# Lavalink

Audio comes from free public Lavalink nodes, used through `lavalink-client`. Nodes are unreliable by nature: assume any of them can fail at any moment.

## Node discovery

- Main provider: the appujet/lavalink-list REST API (`https://lavalink-list.ajieblogs.eu.org/All`). Every list is a `NodeProvider` (`lavalink/providers/`) registered in `NODE_PROVIDERS`, so more lists can be added without touching the rest of the code. "Provider" means a node list; "source" always means a music source (YouTube, Spotify...).
- Fetch at startup, then refresh periodically (about every 24 hours) with a timeout. A failed refresh keeps the last good list.
- Validate every response with zod. Drop invalid entries instead of failing the whole list.
- Use only nodes listed as v4. Merge all lists without duplicates; when a host is listed with and without TLS, keep only the TLS entry.

## Health and capabilities

- Probe each node with `GET /v4/info` and `GET /v4/stats` (with a timeout). A node is healthy only if both answer with the expected shape. This is the real v4 check: some public nodes are other implementations of the v4 API, or report versions like `0.1.0`, so the version number is not used.
- Rank healthy nodes by latency weighted by CPU load (`ranking.ts`). Source support filters nodes per request (`getNodesFor(source)`).
- Healthy nodes are probed again every 5 minutes. Failing nodes are excluded and probed again with exponential backoff (1 minute, doubling, up to 1 hour).

## Fallback

- **Node fallback**: when the active node disconnects or fails, move the affected players to the next healthy node, keeping the current track and position when possible.
- **Playback fallback**: a track its node cannot play (the request fails, or the track fails or gets stuck) is tried once on another node, from where it was, before the player skips it (`LavalinkBackend`). A node is blamed only when another one plays what it could not, so a broken track does not count against it.
- **Source fallback**: search sources are tried in order: `youtube`, `spotify`, `tidal`, `deezer`, `soundcloud`. This order is a single constant. Skip sources that the node does not support.
- **Search node fallback**: a node that does not answer a search (timeout, network) is given up at once, without trying its other sources, and the search moves to the next ready node (`searchOnNodes`): the guild's own node first, then the rest by ranking. A node that answers with no results ends the search.
- **Related tracks** (`related.ts`), for recommendations, autoplay and radios: Spotify recommendations (`sprec:`) for Spotify tracks when the node has Spotify, otherwise the seed's YouTube mix (finding the seed on YouTube first when it comes from another source). Each step that fails falls through to the next, and the result may be empty: recommendations are optional, so this never throws.
- Every fallback is logged at `warn` level, with the node or source involved.
- If no node or source can serve a request, throw a domain error. Never fail silently.

## lavalink-client

The library has its own queue and autoplay logic. It is configured (`lavalink-manager.ts`) so the app's queue is in charge:

- The library's queue stays empty: tracks are played with `play({ clientTrack })` one by one. `autoSkip` is off, and `maxErrorsPerTime` is disabled, so it never skips or destroys a player on its own.
- `autoMove` is on: when a node goes down, the library moves its players to another one and replays the track at its position.
- With its queue empty, natural track ends arrive as `queueEnd`, not `trackEnd`. Listen to both, plus `trackStuck`. Ends with reason `replaced`, `stopped` or `cleanup` are not reported to the player.
- The `playId` travels in the track's `userData`, which Lavalink echoes in every event.
- `NodePool` keeps `TARGET_NODE_COUNT` of the best nodes connected and replaces at once those that fail: the ones the library gives up on, those not ready for `NOT_READY_LIMIT_MS` (the library waits forever for a node that accepts the connection but never answers), those that refuse to play, and those blamed for `BLAME_LIMIT` different tracks. They are suspended for a while (`NodeReputation`) and used again earlier only if there are no others.
- Every `FILL_INTERVAL_MS`, `NodePool` also renews idle nodes (`planRenewal`): those no longer listed or that failed `RENEW_AFTER_FAILURES` health checks in a row, as long as there is a node to replace them, or else the worst one when a free node scores `SWAP_SCORE_RATIO` times better. A node with a player is never renewed, since playback would cut.
- A node can be used only when `isNodeReady`: the library calls it connected with the socket alone, before its session and info are known.
- `closeOnError` is off: with it, the library closes the socket with an invalid code when a node's info cannot be read, and the uncaught error ends the process. To cut a connection use `abortConnection`, since closing a socket during its handshake crashes the process too.
- The library returns error bodies as if the request had worked (except 404), so `LavalinkBackend` checks them when playing.

## Boundaries

- `lavalink/` exposes a small API to `player/` (search, play, stop, seek, set volume, set equalizer...). The rest of the app never uses `lavalink-client` directly.
- The equalizer is the app's five bands (`#lib/types/equalizer.ts`), turned into Lavalink's fifteen by `equalizer-bands.ts`. Nodes can turn filters off: a node whose `/v4/info` does not list `equalizer` refuses it with `EQUALIZER_UNAVAILABLE`.
- Effects (`#lib/types/effects.ts`: speed and pitch) become the `timescale` filter in `effect-filters.ts`, sent together with the equalizer in one filter update. A node without `timescale` refuses them with `EFFECTS_UNAVAILABLE`. Lavalink reports positions in track time, so `PositionClock` advances at the effects' speed (`playbackRate`), and so does the browser's interpolation.
- Node passwords are secrets: never log them and never send them to the client.
- Public nodes are untrusted. Track URLs from them (`uri`, `artworkUrl`) go through `webUrlOrNull` when mapped, so only http(s) URLs reach links and images on the web.
