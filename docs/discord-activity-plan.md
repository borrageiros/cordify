# Plan: Cordify as a Discord Activity

Status: implemented for desktop and web (2026-12-09). Mobile (Android, iOS) is still to be checked.

Decisions taken while building it, which supersede the phases below where they differ:

- The Activity's session cookie keeps the web's name (`session`), only with `SameSite=None; Partitioned; Secure`: the iframe has its own partitioned cookie jar, so the two never meet, and `hooks.server.ts` reads both alike.
- Each launch signs in again (`authorize()` is silent after the first consent), and the server replaces the previous session.
- Embedded mode is client state (`ActivityState`), not a session flag: only the browser has the SDK, which external links need.
- CSRF needed no change: SvelteKit refuses cross-site form posts, and JSON posts need a preflight the app never allows.
- Phase 2b (WebSocket) is not needed: SSE works through the Discord proxy.
- `ACTIVITY_ENABLED` gates the bot's button and the Entry Point command, so apps without Activities keep working.

## Goal

Let users open the web player inside Discord, as an Activity, without changing the web app they reach by link. One SvelteKit app serves both: the Activity is the same pages loaded in Discord's iframe, with its own login and a few embedded-only adjustments.

## How an Activity works (what matters here)

- Discord loads the app in an iframe from `https://<DISCORD_CLIENT_ID>.discordsays.com`, which proxies to the host configured in the Developer Portal (URL Mappings). It adds `frame_id`, `instance_id`, `platform`, `guild_id` and `channel_id` to the URL.
- Every request the browser makes goes through that proxy (Cloudflare Workers). Requests to unmapped hosts fail with `blocked:csp`. Some Discord CDN paths (avatars, icons) bypass the proxy.
- Cookies must be `SameSite=None; Partitioned; Secure`, on the `discordsays.com` domain.
- Login cannot redirect to discord.com: the SDK's `authorize()` returns a code, the server exchanges it, and the client calls `authenticate()`.
- The proxy documents WebSocket support. **SSE is not mentioned.**
- An app has one Entry Point command, global only. Enabling Activities creates a default one ("Launch").
- Activities can be launched in voice channels, text channels and DMs, on desktop, web and mobile.

Server-side requests (Lavalink, LRCLIB, Discord API) do not go through the proxy, and the audio is played by the bot in the voice channel, not by the iframe.

## Phase 0: spike (go / no-go)

Goal: prove the three unknowns before writing production code. Throwaway branch, no tests, no docs.

1. In the Developer Portal: enable Activities, map `/` to a tunnel that points at `bun run dev`. Not a cloudflared quick tunnel (`trycloudflare.com`): its edge buffers `text/event-stream`, so SSE never arrives. Use a named Cloudflare Tunnel or ngrok.
2. Add `@discord/embedded-app-sdk` (needs approval).
3. Minimal bootstrap: init `DiscordSDK`, `authorize()`, POST the code to a temporary endpoint that reuses `AuthService.completeLogin`, set the session cookie as `SameSite=None; Partitioned; Secure`, then navigate to `/guilds/<guild_id>`.
4. Check on desktop app, browser and mobile (Android and iOS):
   - The session cookie is kept across navigations and full reloads.
   - The SSE stream (`/guilds/[guildId]/events`) connects, receives updates without buffering, and survives a few minutes idle.
   - Artwork loads with URL Mappings plus `patchUrlMappings` (including its `src` attribute option, if it exists in the SDK version installed).
   - Discord avatars and guild icons load without mappings.

Results so far (2026-12-09):

- Desktop app: login, cookie kept across a relaunch, artwork through the mapping.
- Web (Chrome): full login from scratch, SSE through the Discord proxy (guild events and a one-per-second test stream, no buffering), artwork.
- Pending: cookie after a reload on web; everything on Android and iOS.

**Go:** cookie and SSE work on every platform. **Partial:** SSE fails, so add Phase 2b. **No-go:** cookies fail on a platform we care about; rethink the session transport before continuing.

## Phase 1: Discord setup and commands

- Hosting: nothing in front of the app may forbid framing. A Cloudflare zone that adds `X-Frame-Options: DENY` (or a CSP `frame-ancestors` without `*.discordsays.com`) makes Discord show "refused to connect"; exclude the app's host from that rule.
- Portal: Activities enabled, URL Mapping `/` → the `PUBLIC_URL` host, Supported Platforms, one mapping per artwork host (decided in Phase 0).
- `scripts/register-commands.ts` does a bulk `PUT`. Include the Entry Point command (type `PRIMARY_ENTRY_POINT`, handler `DISCORD_LAUNCH_ACTIVITY`) in the definitions, so the overwrite does not try to remove it. It is global only: with `DISCORD_DEV_GUILD_ID`, register it globally apart from the guild commands.
- Test: the definitions include exactly one Entry Point command.

## Phase 2: authentication inside the Activity

- **Detection:** a request to `/` with `frame_id` is an Activity launch. It renders a small bootstrap page (new route, e.g. `/activity`) instead of the home page.
- **Bootstrap (client):** init the SDK, `authorize({ scope: ['identify', 'guilds'] })`, POST the code, `authenticate()` with the returned access token, then `goto` the guild of `guild_id`, or the home page in DMs.
- **`POST /auth/activity`:** validates the body with zod, calls a new `AuthService` method that exchanges the code without `redirect_uri` (`exchangeCode` takes it optional), creates the session and sets it in a separate cookie (`activity_session`, `SameSite=None; Partitioned; Secure`). The web cookie stays `lax`.
- **`hooks.server.ts`:** reads the session from either cookie.
- **CSRF:** a `SameSite=None` cookie is sent on cross-site requests. Check that every endpoint that changes state only accepts `application/json` (which forces a CORS preflight), and add that check where missing. SvelteKit's origin check only covers form posts.
- Tests: the new `AuthService` method, the body schema, the cookie options, the content-type check.

## Phase 2b (only if SSE fails in Phase 0): WebSocket transport

Move `GuildEvent` delivery to a WebSocket in the Activity, keeping SSE for the web, both fed by `GuildEventHub`. Check first what SvelteKit 3 and adapter-node offer for WebSockets. This is the largest risk of the plan; estimate it after the spike.

## Phase 3: images

Option chosen from Phase 0:

- **A (preferred):** URL Mappings for the fixed artwork hosts, and `patchUrlMappings` in the bootstrap. No server code.
- **B:** a server endpoint that proxies artwork, with a strict host allowlist (not only `webUrlOrNull`, which accepts any http(s) URL and would allow SSRF).

## Phase 4: embedded experience

An `embedded` flag (from the session or the page data) adjusts the UI:

- Hide logout and login, which make no sense inside Discord.
- External links (invite, track pages) cannot navigate the iframe: open them with `discordSdk.commands.openExternalLink`.
- Launched outside a voice channel or in a DM: the player is read-only, with a notice (the access rules already deny control).
- Check the layout in the small portrait iframe on mobile.
- New strings go through i18n (en, es).

## Phase 5: launch from the bot

- Add a "Open in Discord" button next to the web link in the bot's panel (`panel/web-link.ts`). It is not a link button but an interaction button, whose handler answers with `interaction.launchActivity()`.
- The existing link button stays, to open the browser.
- Tests: the row contains both buttons; the handler launches the Activity.

## Phase 6: docs

- `README.md`: the Activity, its portal setup and how to develop it with a tunnel.
- `.ai/rules/architecture.md`: the Activity login and cookie under "Web authentication", the embedded flag, and the transport if Phase 2b happens.
- `.ai/rules/discord-bot.md`: the Entry Point command and the launch button.
- `.env.example`: only if a new variable appears (none planned).

## Open questions

- **Blocking for production.** Discord only opens an unverified Activity for the app's team and invited App Testers, in servers of fewer than 25 members and in DMs; the installation type does not change it (first seen on 2026-12-09). Verification (App Verification in the Developer Portal) lifts it. To find out: whether the app is eligible, and what Discord asks for a music bot.

- Which artwork hosts the configured Lavalink sources return (YouTube, Spotify, SoundCloud…): needed for the URL Mappings.
- Whether `/activity` or the root page should hold the bootstrap (routing decision for Phase 2).

## Dependencies

- `@discord/embedded-app-sdk`: needed from Phase 0. Pending approval.
