<div align="center">

<img src="static/logo-animation.svg" alt="Cordify logo" width="160" />

# Cordify

**A Discord music bot with a Spotify-like web player.**

Play music in your voice channels and control it from Discord or from the browser. Both stay in sync.

![SvelteKit](https://img.shields.io/badge/SvelteKit-FF3E00?logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![discord.js](https://img.shields.io/badge/discord.js-5865F2?logo=discord&logoColor=white)
![Lavalink](https://img.shields.io/badge/Lavalink-v4-1DB954)
![Bun](https://img.shields.io/badge/Bun-000000?logo=bun&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

</div>

<img src="docs/images/web-player.svg" alt="The Cordify web player: servers and library on the left, recommendations and recent plays in the middle, the current song and the queue on the right, and the player bar at the bottom" width="100%" />

---

## ✨ Overview

- 🤖 **Discord bot**: plays music in voice channels, controlled with slash commands and a live control panel.
- 🌐 **Web player**: a Spotify-like interface with a modern, minimalist design. It works as a remote control: the audio only plays in Discord.
- 🎮 **Discord Activity**: optionally, the same web player opens inside Discord, from the Activities button of a voice channel or the bot's panel, already signed in.
- 🔄 **Two ways to control it**: everything can be done from Discord or from the web, and both stay in sync in real time.
- 🏠 **Multi-server**: the bot can run in many servers at once, each with its own independent queue.
- 🎧 **Voice channel control**: only users in the same voice channel as the bot can control it, from Discord or from the web. There are no DJ roles or vote-skips.
- 👋 **Voice presence**: the bot stays while there are people in the channel. When it becomes empty, the bot leaves and that server's queue is cleared.

## 🎵 Features

The usual player controls: ▶️ play, ⏸️ pause, ⏭️ skip, ⏮️ previous, ⏩ seek, 🔊 volume, 🔀 shuffle, 🔁 loop (track and queue), and queue management (add, remove, reorder, clear).

On the web, the start page greets you, takes you straight to the server whose voice channel you are in, and shows what is playing in each of your servers. Each server has:

- 🏡 **A home page** with recent plays and the month's most played songs in that server, from Discord or the web.
- 🔍 **Search** with a results page. Click a song to queue it, or to start it when nothing is playing. Its options menu (⋯) can also force it to play now, play it next, add it to a playlist or your liked songs, or open its radio. Playlist links can be played or queued whole.
- 📚 **A library**: your ♥ liked songs and personal playlists, usable in every server, plus the server's shared playlists, which anyone in it can edit. Any playlist can be copied: a server playlist to your own, or yours to the server. A new playlist can also be imported from a YouTube or Spotify playlist link.
- 📊 **Server stats**, from the chart button in the server's header: plays, who played music, a rough listening time, plays over time, and who plays the most, the most played songs and artists, over the last 7 days, 30 days or year.
- 📻 **Radios**, as in Spotify: from the radio button of any song, the radio of that song or of its artist, about 50 similar songs to play, queue or save as a playlist. When it ends, autoplay carries on if it is on.
- 💡 **Recommendations** based on what was played recently in the server: YouTube mixes, or Spotify recommendations on nodes that support them.
- 🎚️ **An equalizer** in the player bar's sound and playback menu: presets, or five bands (bass to treble) set by hand. It lasts until the bot leaves, like the volume.
- ✨ **Sound effects** in the same menu: nightcore and vaporwave presets, or speed and pitch set by hand. The progress bar follows the speed. They last until the bot leaves, too.
- 🎤 **Synced lyrics** from [LRCLIB](https://lrclib.net), from the player bar: the current line follows the song, and clicking a line jumps there. Songs without timed lyrics show the plain text.
- 🌙 **A sleep timer** in that menu too: the bot leaves the voice channel after 15 to 90 minutes, or when the current song ends.
- 🎲 **Autoplay**, switched per server from that menu: when the queue ends, the bot keeps playing similar songs.
- 📋 **The queue** beside the page on wide screens, and on a page of its own from the player bar's queue button. Drag songs to reorder them, or play any of them right away.
- 🔔 **Live notices**: a short message when someone else adds songs, from Discord or the web, and a confirmation when you add them yourself.
- 📱 **Installable**: add it to your phone's home screen or install it from the browser, and it opens in its own window.
- ⌨️ **Media keys and shortcuts**: the media keys, headphone buttons and the phone's lock screen control the bot and show its song. Space plays or pauses, and `/` or Ctrl+F jumps to the search.
- ❔ **The Discord commands**, with their aliases and options, from the profile menu or the **?** in a server's header.

From the profile menu you can open **your stats**: what you played on every server, with the same periods, your top songs, artists and servers. Only you can see them.

There you can also pick a **color theme**: black (the default), Discord, light, lilac, ocean, amber, rose or paper. Your browser remembers it.

📊 **An admin panel** at `/admin`, for the people listed in `ADMIN_USER_IDS`, from their profile menu: the servers the bot is in, where it is playing now, the most active servers and people, the most played songs, plays per day, the Lavalink nodes and the process's uptime and memory, over the last 7 days, 30 days or year. Everyone else gets a 404.

## 💬 Discord commands

| Command                 | Aliases              | Description                                                                      |
| ----------------------- | -------------------- | -------------------------------------------------------------------------------- |
| `/play <query>`         | `/p`, `/reproducir`  | Play a song or add it to the queue. Accepts a search or a link (also playlists). |
| `/radio <kind> [query]` | `/emisora`           | Queue the radio of a song or an artist: of what is playing, or of a search.      |
| `/skip`                 | `/s`, `/saltar`      | Skip the current song.                                                           |
| `/previous`             | `/prev`, `/anterior` | Restart the current song, or play the previous one if it just started.           |
| `/pause`                | `/pausar`            | Pause the music.                                                                 |
| `/resume`               | `/reanudar`          | Resume the music.                                                                |
| `/stop`                 | `/detener`           | Stop the music and clear the queue.                                              |
| `/leave`                | `/dc`, `/salir`      | Disconnect the bot from the voice channel and clear the queue.                   |
| `/sleep <when>`         | `/dormir`            | Leave the voice channel after a while (15–90 min) or when the song ends.         |
| `/seek <position>`      | `/ir-a`              | Jump to a time in the current song (`1:30` or `90`).                             |
| `/volume <level>`       | `/vol`, `/volumen`   | Set the volume (0–100).                                                          |
| `/eq <preset>`          | `/ecualizador`       | Pick an equalizer preset: flat, bass boost, pop, rock, electronic, classical...  |
| `/effect <preset>`      | `/fx`, `/efecto`     | Pick a sound effect: normal, nightcore or vaporwave.                             |
| `/loop <mode>`          | `/repetir`           | Repeat nothing, the current song or the whole queue.                             |
| `/queue`                | `/q`, `/cola`        | Show the queue (only to you).                                                    |
| `/lyrics`               | `/letra`             | Show the lyrics of the current song (only to you).                               |
| `/shuffle`              | `/mezclar`           | Shuffle the queue.                                                               |
| `/move <from> <to>`     | `/mover`             | Move a song to another position in the queue.                                    |
| `/remove <position>`    | `/rm`, `/quitar`     | Remove a song from the queue.                                                    |
| `/clear`                | `/vaciar`            | Remove every upcoming song, keeping the current one.                             |

Command names are English, with Spanish and short aliases. Queue positions are the ones `/queue` shows. When a song cannot be played, the bot says so in the channel of the server's last command.

### 🎛️ Now-playing panel

Replies are embeds. A `/play` that starts the music replies with the server's **now-playing panel**:

- the song with its link and cover, who asked for it, and what comes next;
- buttons to ⏮️ go back, ⏯️ pause, ⏭️ skip, ⏹️ stop and 🔁 repeat;
- a link to the server's page on the web, when `PUBLIC_URL` is set;
- an **Open in Discord** button that opens the web player as an Activity, when `ACTIVITY_ENABLED` is on.

Every other reply (notices, errors, queued songs, `/queue`, `/lyrics`) also has the button that opens the server's page on the web, when `PUBLIC_URL` is set.

The panel is **a single message edited in place** as the music changes, so it never posts (or notifies) once per song. Using the buttons of an older panel makes that one the panel.

The bot **leaves no trace in the channel**: the panel is deleted when the music ends (the queue runs out, `/stop`, or the bot leaves; pausing keeps it), and the replies to commands ("⏭️ Skipped", "added to the queue"...) disappear after a few seconds. Errors are only visible to whoever ran the command.

## 🌍 Languages

🇬🇧 English and 🇪🇸 Spanish.

- **Web**: it starts in the browser's language, and you can change it from the profile menu; your browser remembers the choice.
- **Bot**: replies follow each user's Discord language. The panel and announcements, read by the whole channel, use the server's language.

## 🚀 Self-hosting

Cordify ships as a Docker image. You need a server with Docker, a domain with HTTPS pointing to it, and a Discord application.

### 1. Create the Discord application

In the [Discord Developer Portal](https://discord.com/developers/applications), create an application, then:

1. **General Information**: copy the **Application ID** (`DISCORD_CLIENT_ID`).
2. **Bot**: reset and copy the **token** (`DISCORD_TOKEN`). No privileged intents are needed.
3. **OAuth2**: copy the **Client Secret** (`DISCORD_CLIENT_SECRET`), and add `https://your-domain/auth/callback` as a **redirect**.
4. Invite the bot to your server with this link, replacing `YOUR_CLIENT_ID`:

```text
https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&scope=bot%20applications.commands&permissions=3165184
```

It asks for what the bot uses: view channels, send messages, embed links, connect and speak.

Once the web is running, the **+** at the end of every server list (`/invite`) opens this same link, to add the bot to more servers.

### 2. Configure it

Create a `.env` file:

```ini
DISCORD_TOKEN=your-bot-token
DISCORD_CLIENT_ID=your-application-id
DISCORD_CLIENT_SECRET=your-client-secret

# Your public address, with https and no trailing slash.
ORIGIN=https://your-domain
PUBLIC_URL=https://your-domain
```

| Variable                | Required | What it is                                                                                                        |
| ----------------------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| `DISCORD_TOKEN`         | ✅       | The bot token. Keep it secret.                                                                                    |
| `DISCORD_CLIENT_ID`     | ✅       | The application ID.                                                                                               |
| `DISCORD_CLIENT_SECRET` | ✅       | The OAuth2 client secret, for signing in on the web. Keep it secret.                                              |
| `ORIGIN`                | ✅       | The address people open the web at. Sign-in redirects to `<ORIGIN>/auth/callback`.                                |
| `PUBLIC_URL`            |          | Usually the same address. Lets the bot link to the web, show the logo, and name itself to LRCLIB.                 |
| `DATABASE_PATH`         |          | Where history, favorites and playlists are saved. Defaults to `data/cordify.db`; keep it.                         |
| `LOG_LEVEL`             |          | `debug`, `info` (default), `warn` or `error`.                                                                     |
| `ACTIVITY_ENABLED`      |          | `true` once Activities are set up (see [the Discord Activity](#5-optional-the-discord-activity)). Off by default. |
| `ADMIN_USER_IDS`        |          | Comma-separated Discord user IDs that can open the admin panel (`/admin`). Empty by default.                      |
| `DISCORD_DEV_GUILD_ID`  |          | Only for registering commands: a server ID to register them there instantly, instead of globally.                 |

### 3. Run it

With Docker Compose, in a `docker-compose.yml` next to the `.env`:

```yaml
services:
  cordify:
    image: borrageiros/cordify:latest # borrageiros/cordify:arm64 on ARM servers (Raspberry Pi...)
    restart: unless-stopped
    env_file: .env
    ports:
      - '3000:3000'
    volumes:
      - cordify-data:/app/data # history, favorites and playlists

volumes:
  cordify-data:
```

```sh
docker compose up -d
```

The web listens on port `3000`. Put it behind your reverse proxy (Caddy, nginx, Traefik...) with HTTPS on your domain. Live updates use Server-Sent Events, so turn off response buffering for it (with nginx, `proxy_buffering off;`).

### 4. Register the slash commands

Once, and again after an update that changes the commands:

```sh
docker compose run --rm cordify node build/register-commands.js
```

Global commands can take a while to show up in Discord. To try them right away in one server, set `DISCORD_DEV_GUILD_ID` to its ID for this step.

### 5. Optional: the Discord Activity

The web player can also open inside Discord, as an Activity. It is the same app: nothing changes for people who open it by link. Inside a server, the Activity opens that server's player directly and reaches no other one: it does not list servers.

1. In the [Developer Portal](https://discord.com/developers/applications), open the application:
   - **Activities → Settings**: turn on **Enable Activities**. Discord adds a **Launch** command for it.
   - **Activities → URL Mappings**: map the root (`/`) to your address without `https://` (for example `cordify.example.com`), and add these, so covers load inside Discord:

     | Prefix             | Target                    |
     | ------------------ | ------------------------- |
     | `/img/ytimg`       | `i.ytimg.com`             |
     | `/img/scdn`        | `i.scdn.co`               |
     | `/img/tidal`       | `resources.tidal.com`     |
     | `/img/deezer-cdn`  | `cdn-images.dzcdn.net`    |
     | `/img/deezer-ecdn` | `e-cdns-images.dzcdn.net` |
     | `/img/sndcdn`      | `i1.sndcdn.com`           |

Until the app is verified (**App Verification** in the Developer Portal), Discord only opens its Activity for the app's team and invited **App Testers**, in servers of fewer than 25 members and in DMs. Verified Activities have no such limit.

2. Set `ACTIVITY_ENABLED=true` and restart. The bot's panel gets the **Open in Discord** button.
3. Register the commands again (step 4): with Activities on, Discord refuses a registration without the **Launch** command, and `ACTIVITY_ENABLED` adds it.

Discord shows the page in a frame, so nothing in front of the app may forbid that: remove `X-Frame-Options` and any `frame-ancestors` policy for its address, for example in your reverse proxy or a Cloudflare rule. Discord answers with "refused to connect" otherwise.

For development, Discord must reach `bun run dev` through a public HTTPS tunnel: a named Cloudflare Tunnel or ngrok, not a `trycloudflare.com` quick tunnel, which buffers Server-Sent Events. Map the root to the tunnel's host, and set it as `ACTIVITY_DEV_HOST` in `.env` so Vite accepts it. Discord has a single URL mapping per application, so a second application for development keeps the real one working.

### 🔄 Updating

```sh
docker compose pull && docker compose up -d
```

Queues are kept in memory, so restarting stops the music and empties the queues; the library and history are kept in the volume.

## 🔊 Music sources

Cordify needs no audio server of its own: it streams through **free public Lavalink servers**, found and health-checked automatically. If one goes down, playback moves to another and resumes where it was. Searches try YouTube, Spotify, Tidal, Deezer and SoundCloud, in that order, depending on what each server supports.

Public servers come and go, so a song may occasionally fail to play: the bot says so and moves on to the next one.

## 🔐 Privacy

- Sign-in uses Discord OAuth2 with the `identify` and `guilds` scopes only: your name, avatar and server list, to show the servers you share with the bot.
- Play history, favorites, playlists and server settings are saved in the SQLite file on your volume.
- To find lyrics, the server sends the song's title, artist and length to [LRCLIB](https://lrclib.net), identifying itself with the app name and `PUBLIC_URL`. Nothing about who is listening is sent. Nothing else leaves the server, apart from the music sources themselves.

## 🧰 Built with

SvelteKit · Svelte 5 · TypeScript · Tailwind CSS · discord.js · Lavalink · SQLite · Bun · Docker

Want to contribute? The project rules for developers are in [`CLAUDE.md`](CLAUDE.md) and [`.ai/rules/`](.ai/rules/).
