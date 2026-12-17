# Discord bot

## Commands

- The commands as data (`COMMAND_NAMES`, `COMMAND_ALIASES`, `OPTIONS`, `COMMAND_OPTIONS`, and `COMMAND_GROUPS` for the web) live in `#lib/types/commands.ts`, with no `discord.js` import, so the web can list them in its help panel. `bot/commands/definitions.ts` builds the Discord definitions from them (`SlashCommandBuilder`, with localizations). Neither has app imports, so the registration script can load them without starting the app.
- One handler file per command in `bot/commands/`, implementing `CommandHandler`. Handlers are listed in `COMMAND_HANDLERS`, typed by `CommandName`, so a command cannot lack one. Do not discover files dynamically.
- Command names are English. Discord has no aliases, so each alias (`COMMAND_ALIASES`: the Spanish word, plus a short form where useful) is registered as one more command with the same options, and `resolveCommand` maps it to its handler. Aliases must not collide.
- A command is a thin adapter. It reads the options, calls `access/`, calls `player/`, then replies. No business logic.
- Commands that change an existing player are built with `playerCommand` (`commands/player-command.ts`), which runs the access check and replies publicly with the message the action returns.
- Option names are English and declared in `OPTIONS`; each command's options are data in `COMMAND_OPTIONS`. A new command also goes in one of `COMMAND_GROUPS` (a test checks it). Users type 1-based queue positions, as `/queue` shows them; `upcomingAt` turns them into entry ids before calling the player.
- Use `deferReply` when a command may take more than about 2 seconds (searching, connecting to a node). Discord rejects replies after 3 seconds.
- Errors and access denials get ephemeral replies. Successful actions that matter to everyone in the channel get public replies, which are deleted after a while (`bot/transient-message.ts`: notices after `NOTICE_LIFETIME_MS`, `/play`'s queued reply after `QUEUED_LIFETIME_MS`), so channels keep no trace of them.
- Every reply is an embed, built by the pure functions in `bot/embeds/` (tested without Discord): a one-line `noticeEmbed` for controls, `errorEmbed` for errors, and dedicated embeds for queued tracks, playlists and `/queue`. Embeds use `EMBED_COLORS`; track links and covers come from `Track`, already filtered by `webUrlOrNull`. Embeds with a header line (panel, queued, playlist, `/queue`) show the app logo beside it, loaded from `PUBLIC_URL` (`/logo.png`: Discord does not render SVG); one-line notices and errors do not.
- Registration is a separate script, not something done on every startup: `bun run commands:register` (globally, or in `DISCORD_DEV_GUILD_ID` only). Run it after changing a definition. A global registration also sends the Activity's Entry Point command (`entryPointCommandJson`): Discord creates it when Activities are enabled, accepts it only as a global command, and refuses a bulk overwrite that leaves it out.
- User text shown in messages (titles, names) goes through `escapeMarkdown`.

## Events

- One gateway event handler per file in `bot/events/`.
- Request only the intents the bot needs, and document why each one is needed (`discord/client.ts`). Currently `Guilds` and `GuildVoiceStates`; `GuildMembers` is privileged and not used.
- Raw voice gateway events are forwarded to Lavalink (`lavalink/voice-packets.ts`).

## Voice presence

- The bot joins the caller's voice channel when playback starts.
- The bot stays while at least one non-bot member is in the channel. When the channel has no human members left, it leaves right away.
- Leaving for any reason (empty channel, kicked, moved, disconnected, `/leave` or the web's disconnect button) destroys that guild's player and clears its queue.
- Detect these cases from `voiceStateUpdate`.

## Now-playing panel

- Each guild has at most one panel (`bot/panel/now-playing-panels.ts`): a message with the current track and control buttons. It is created by a `/play` that starts playback (the reply itself), and edited in place on every change the panel shows, at most once per `PANEL_EDIT_DELAY_MS`. Never post a message per track: edits do not notify anyone.
- It is read by the whole channel, so it uses the guild's preferred language (`guildTranslator`). It is deleted once nothing is loaded (the queue ran out, `/stop`) and when the player is destroyed; a paused track keeps it.
- Buttons carry `panel:<control>` custom ids and go through the same access check and `GuildPlayer` methods as the commands. Pressing a button on an older panel makes that message the panel, and the previous one is deleted.
- With `ACTIVITY_ENABLED`, the panel also has an **Open in Discord** button beside the web link (`webLinkRows`' `canLaunchActivity`). Its custom id is `LAUNCH_ACTIVITY_CUSTOM_ID`, and the interaction handler answers it with `launchActivity()`; access is checked by the web once the Activity is open.
- Every message of the bot carries the web link button (`webLinkRows`, `bot/panel/web-link.ts`; `webLink` in the command context): the panel, also once the player is gone, notices, errors, queued tracks, `/queue`, `/lyrics` (to the lyrics page) and failure announcements. It needs `PUBLIC_URL`; without it there is no link.

## Announcements

- Events that happen after a command has replied (a track that cannot be played while the queue advances) go to the text channel of the guild's last command or panel button (`TrackFailureAnnouncer`), in the guild's preferred language. If the bot cannot write there, the message is skipped. It is deleted after `FAILURE_LIFETIME_MS`.
