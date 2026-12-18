# Architecture

One Node.js process runs the SvelteKit app (`adapter-node`) and the Discord bot (`discord.js`). Audio is handled by remote Lavalink nodes through `lavalink-client`. Live state (players, queues, sessions) lives in memory; what must survive a restart (play history, favorites, playlists) lives in a local SQLite file (see `storage.md`).

## Folder structure

```
src/
  env.ts                  # environment variables (defineEnvVars + zod)
  hooks.server.ts         # startup, shutdown, session handling
  hooks.client.ts
  routes/                 # pages and endpoints: thin adapters only
  lib/
    components/
      ui/                 # generic primitives (Button, Slider, Icon...)
      <feature>/          # feature components (player/, queue/, guild/...)
    activity/             # the Discord Activity in the browser: SDK connection and login, URL mappings, external links
    i18n/                 # dictionaries and locale handling
    theme/                # color theme names and the client's theme state
    types/                # types shared by client and server (DTOs, events)
    utils/                # pure, framework-free helpers
    server/               # server-only (enforced by SvelteKit)
      logger.ts
      errors.ts
      auth/               # Discord OAuth2 and sessions
      db/                 # SQLite connection, migrations, shared track store
      history/            # play history per guild (recorded from player events) and the stats queries over it
      stats/              # the stats of a server's and a person's pages, and the periods and charts shared with /admin
      catalog/            # ids for the tracks shown to the web; actions refer to tracks by them
      library/            # favorites and playlists (personal or per guild), and who may use them
      lyrics/             # song lyrics from LRCLIB, cached in memory; shared by the web and /lyrics
      recommendations/    # related tracks (cached per seed), recommendations per guild, autoplay and song or artist radios
      admin/              # who the bot's admins are, and the statistics of the /admin page
      settings/           # per-guild settings that outlive the player (autoplay)
      access/             # "is this user allowed to control this guild's player?"
      player/             # domain: per-guild player and queue. Single source of truth
      lavalink/           # node discovery, health checks, failover
      discord/            # discord.js client and gateway cache views, shared by bot and web
      bot/                # Discord interface: assembles the bot (bot.ts)
        commands/         # definitions.ts (data only) + one handler file per slash command
        events/           # one file per gateway event
      realtime/           # SSE broadcasting of player state
      web/                # helpers shared by endpoints: guild access, JSON error responses
```

Use the `#lib` alias for imports from `src/lib` (SvelteKit 3 replaced `$lib` with `#lib`). Never use long relative paths (`../../`).

## Layers and dependencies

```
routes/ ──┐
          ├──> access/
bot/ ─────┤
          └──> player/ (PlayerService) ──> AudioProvider / AudioBackend <── lavalink/ implements them
                   │
                   └──> realtime/ (emits state changes)
```

- `routes/` and `bot/` are **interfaces**. They parse and validate the input, check access, call `player/`, and format the output. They hold no business logic.
- `routes/` and `bot/` never import each other. Anything they share goes in `player/`, `access/` or `lib/types/`.
- `player/` does not know about HTTP or Discord interactions. It never imports from `routes/` or `bot/commands/`.
- `lavalink/` only knows about nodes and audio. It knows nothing about queues or users. It implements the `AudioProvider` and `AudioBackend` interfaces that `player/` defines (dependency inversion), so `player/` never imports `lavalink/`. The same goes for autoplay: `player/` defines `AutoplaySource` and `recommendations/` implements it; the bot wires them together.
- `PlayerService` is the entry point of `player/` for both interfaces: it creates players on demand (joining the voice channel), searches, and destroys players when the bot leaves.
- Client code never imports from `lib/server/`. Data reaches the client through `load`, endpoints or SSE, using types from `lib/types/`.

## Player state

- Each guild has exactly one player instance, held in a registry keyed by guild id.
- Every change goes through the player's methods: `play`, `skip`, `enqueue`, `move`... Nothing mutates queue arrays from outside.
- Operations on the same guild run one at a time, so a Discord command and a web action at the same moment cannot interleave. The player owns that serialization.
- Queue entries are addressed by `entryId`, never by index: an index sent by the web can be stale by the time it arrives.
- Tracks the web wants to add are addressed by catalog id (`TrackCatalog`), never sent as data: the server only plays tracks it found itself, since a made-up encoded track could make the bot play any URL. Every list of tracks sent to the web (search, history) issues ids for them.
- The queue is pure functions over immutable state (`player/queue.ts`); `GuildPlayer` holds the only copy. Playback (status, volume, position) is in `Playback`, which talks to an `AudioBackend`; the player never touches Lavalink directly.
- Every playback has a `playId`. Backend events (track end, position) carry it, and events from an earlier playback are ignored.
- After every change, the player emits a typed event and `realtime/` broadcasts the new state to that guild's subscribers.
- When the bot leaves a voice channel, for any reason, the player is destroyed and its queue is cleared.

## Access control

Applies to every control action (anything that changes the player), whether it comes from Discord or the web. Viewing the queue only requires being a member of the guild:

1. The user is a member of the guild.
2. The user is in a voice channel of that guild.
3. If the bot is already in a voice channel, it is the same one.

There are no roles: anyone who passes these checks can control everything. These checks live in `access/` only, and both interfaces call them.

## Web authentication

- Login is Discord OAuth2 (`identify`, `guilds`) in `auth/`. The redirect URI is `<origin>/auth/callback`; every origin (dev and production) must be listed in the Discord Developer Portal.
- The `state` parameter is stored in a short-lived httpOnly cookie and checked on the callback (login CSRF).
- Sessions are in memory (`SessionStore`), like queues: lost on restart. The cookie holds a random token; the store keys sessions by its SHA-256.
- `hooks.server.ts` loads the session into `locals.session`. Server code reads the user from there, never from client input.
- The user's guild list comes from OAuth and is refreshed every 10 minutes with their access token. "Guilds the user shares with the bot" is that list intersected with the bot's gateway cache.
- Logout is POST only.
- Inside a Discord Activity (`/` with Discord's `frame_id` redirects to `/activity`), the page cannot be redirected to the consent screen: `ActivityState` (`#lib/activity/`) connects the SDK, its `authorize()` gives a code with no redirect URI, and `POST /auth/activity` exchanges it (`AuthService.completeActivityLogin`) and answers the access token for the SDK's `authenticate()`. Each launch signs in again and replaces the previous session. The page sends the guild the Activity was opened in, kept as the session's `activityGuildId`: `AuthService.guildIds` then reaches only that guild, so every other one answers 404, `/` redirects to its page and the sidebar lists no servers. An Activity opened in a DM has none and works like the web. The iframe is a third-party context, so that session cookie is `SameSite=None; Partitioned; Secure` (`setActivitySessionCookie`), with the same name, so `hooks.server.ts` reads both alike. This is safe from CSRF because SvelteKit refuses cross-site form posts and every endpoint that changes state takes JSON, which needs a CORS preflight that the app never allows.
- In the Activity the browser can only reach Discord's proxy: cover art goes through the URL mappings in `activity/url-mappings.ts` (each one also set in the Developer Portal), and links that would leave the app are opened in the browser through the SDK (`ActivityLinks`). Signing out is hidden there.
- Bot admins are the Discord user ids in `ADMIN_USER_IDS`, checked by `admin/admins.ts`. Only they see the admin panel (`/admin`) in the profile menu; for anyone else the page answers 404, so it does not reveal that it exists. Its statistics are gathered on each load by `collectAdminStats`, from the history, the gateway cache, the player registry and the Lavalink nodes; nothing is stored for it.
- The history's statistics are queried by `PlayStats` (`history/play-stats.ts`) for a `PlayScope`: everywhere (`/admin`), one guild (`/guilds/[guildId]/stats`, for its members, who see each other by name, never by id) or one person (`/stats`, only for themselves). `stats/` turns them into the pages' data. Listening time is approximate: a skipped track counts whole.

## Environment and secrets

- All variables are declared in `src/env.ts` with `defineEnvVars` and a zod schema, so they are validated at startup. Read them from `$app/env/private` or `$app/env/public`, never from `process.env`.
- The one exception is `ACTIVITY_DEV_HOST`, read by `vite.config.ts` (development only), since the dev server's config runs before the app.
- Every variable is listed in `.env.example` with a short comment. Never commit `.env`.
- Secrets (bot token, OAuth secret, session secret) are never `public` and never reach the client.

## Lifecycle

- Startup happens in `startApp()` (`#lib/server/app.ts`), called from the server `init` hook: open the database, discover Lavalink nodes, start the watchers of player events (realtime, history), then log in the bot. It is a singleton promise, because Vite re-runs `init` when `hooks.server.ts` changes in dev. Never start services directly from the hook.
- Long-lived singletons (Discord client, Lavalink manager, player registry) are created through `singleton()` in `#lib/server/singleton.ts`, which stores them on `globalThis` so Vite HMR in dev does not create duplicates. Add each new one to its `Singletons` interface.
- Cleanup is registered with `getLifecycle().onShutdown(name, task)`. Tasks run in reverse order, each with a timeout.
- On shutdown (SIGINT/SIGTERM), stop accepting work, destroy players, leave voice channels, close the Lavalink and Discord connections, then exit.

## Realtime

Server to client updates use SSE. Client to server actions use regular requests (form actions or endpoints) that go through the same `access/` and `player/` path as Discord commands.

- `GET /guilds/[guildId]/events` streams `GuildEvent`s (`#lib/types/realtime.ts`): the full player snapshot after every change (`null` when there is no player), with the name of the bot's voice channel (the hub gets it from the gateway cache), failed tracks, and who added songs (`tracksAdded`, which the web shows as a notice: "Ana added X" for others, a confirmation such as "Added to the queue: X" for the user's own). A new subscriber gets the current state first. `GuildEventHub` watches every player the registry creates.
- Each guild's pages share one connection (`PlayerScope`, read with `getPlayer()`), created by the guild layout and re-created when the guild changes. Pages that show history depend on `GUILD_HISTORY_DEPENDENCY`, and the lyrics page on `CURRENT_TRACK_DEPENDENCY`; the scope invalidates both when a new track starts.
- The library has its own endpoint, `POST /guilds/[guildId]/library/actions` (`LibraryAction`, `#lib/types/library.ts`). Tracks are named by `TrackRef`: a catalog id, or the entry id of a track in the guild's queue. Personal playlists and favorites belong to the user; guild playlists to the guild, editable by any member, and only visible from that guild's pages. Access is checked in `library/playlist-access.ts`; a playlist the user may not see is reported as not found.
- The guild layout loads the library view (`page.data.library`, typed in `App.PageData`) and depends on `LIBRARY_DEPENDENCY`; the root `LibraryState` (`getLibrary()`) reads it, so the sidebar can show it, and invalidates it after each change.
- `POST /guilds/[guildId]/player` takes one `PlayerAction` (`#lib/types/player-actions.ts`), validated with the same zod schema on both sides. It answers 204, or `{ code, params }` with an HTTP status, which the UI translates with `errors.<code>`.
- The browser validates every SSE payload with zod and interpolates the position locally from the time it received the snapshot, so it does not depend on the server clock. It does not poll.
