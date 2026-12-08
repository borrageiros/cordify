/**
 * Live player state of one guild in the browser: listens to the SSE stream, interpolates the
 * playback position between events, and sends actions to the server.
 */
import { createContext } from 'svelte';
import { resolve } from '$app/paths';
import type { WebError } from '#lib/types/errors.ts';
import type { PlayerAction } from '#lib/types/player-actions.ts';
import type { PlayerSnapshot } from '#lib/types/player.ts';
import { guildEventSchema } from '#lib/types/realtime.ts';
import { postJson } from '#lib/utils/post-json.ts';

/** How often the interpolated position is refreshed while playing. */
const TICK_MS = 250;

/**
 * One per open guild, created by `PlayerScope`, which calls `connect()` from an `$effect` and
 * hands it to the guild's components through `getPlayer()`.
 */
export class PlayerConnection {
	snapshot: PlayerSnapshot | null = $state(null);
	/** Name of the bot's voice channel while it is in one, when the server knows it. */
	voiceChannelName: string | null = $state(null);
	/** Whether the SSE stream is open. The browser reconnects on its own when it drops. */
	connected = $state(false);
	error: WebError | null = $state(null);
	/** Title of the last track that could not be played. */
	failedTrack: string | null = $state(null);

	/** Client time when the snapshot arrived; avoids depending on the server clock. */
	#receivedAt = $state(0);
	#now = $state(0);

	/** Current position, advancing locally while playing. */
	readonly positionMs = $derived.by(() => {
		const snapshot = this.snapshot;
		const track = snapshot?.current?.track;
		if (snapshot === null || track === undefined) return 0;
		const elapsed = snapshot.status === 'playing' ? Math.max(this.#now - this.#receivedAt, 0) : 0;
		const position = snapshot.positionMs + elapsed;
		return track.isStream ? position : Math.min(position, track.durationMs);
	});

	/** Whether a track is loaded, playing or paused: playing another one would interrupt it. */
	readonly hasCurrent = $derived((this.snapshot?.current ?? null) !== null);

	constructor(readonly guildId: string) {}

	/** Opens the stream. Returns a function that closes it. Browser only. */
	connect(): () => void {
		const source = new EventSource(
			resolve('/guilds/[guildId=snowflake]/events', { guildId: this.guildId })
		);
		source.onopen = () => {
			this.connected = true;
		};
		source.onerror = () => {
			this.connected = false;
		};
		source.onmessage = (message: MessageEvent<string>) => {
			this.#receive(message.data);
		};
		const ticker = setInterval(() => {
			this.#now = Date.now();
		}, TICK_MS);

		return () => {
			clearInterval(ticker);
			source.close();
		};
	}

	/** Sends an action. On failure, `error` holds the reason to show. */
	async send(action: PlayerAction): Promise<void> {
		const result = await postJson(
			resolve('/guilds/[guildId=snowflake]/player', { guildId: this.guildId }),
			action
		);
		this.error = result.ok ? null : result.error;
	}

	#receive(data: string): void {
		let parsed: unknown;
		try {
			parsed = JSON.parse(data);
		} catch {
			return;
		}
		const event = guildEventSchema.safeParse(parsed);
		if (!event.success) return;

		if (event.data.type === 'trackFailed') {
			this.failedTrack = event.data.title;
			return;
		}
		this.snapshot = event.data.snapshot;
		this.voiceChannelName = event.data.voiceChannelName;
		this.#receivedAt = Date.now();
		this.#now = this.#receivedAt;
	}
}

/** The open guild's connection, for every component of its pages. Set by `PlayerScope`. */
export const [getPlayer, setPlayer] = createContext<PlayerConnection>();
