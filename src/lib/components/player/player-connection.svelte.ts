/**
 * Live player state of one guild in the browser: listens to the SSE stream, interpolates the
 * playback position between events, and sends actions to the server.
 */
import { createContext } from 'svelte';
import { resolve } from '$app/paths';
import type { WebError } from '#lib/types/errors.ts';
import type { PlayerAction } from '#lib/types/player-actions.ts';
import { playbackRate } from '#lib/types/effects.ts';
import type { PlayerSnapshot } from '#lib/types/player.ts';
import { guildEventSchema, type GuildEvent } from '#lib/types/realtime.ts';
import { postJson } from '#lib/utils/post-json.ts';

/** Someone added songs to the queue, from Discord or the web. */
export type TracksAddedNotice = Extract<GuildEvent, { type: 'tracksAdded' }>;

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

	/** Not reactive: listeners are called, never rendered. */
	#addedListeners: ((notice: TracksAddedNotice) => void)[] = [];

	/** Client time when the snapshot arrived; avoids depending on the server clock. */
	#receivedAt = $state(0);
	#now = $state(0);

	/** Current position, advancing locally while playing, at the speed of the effects. */
	readonly positionMs = $derived.by(() => {
		const snapshot = this.snapshot;
		const track = snapshot?.current?.track;
		if (snapshot === null || track === undefined) return 0;
		const elapsed =
			snapshot.status === 'playing'
				? Math.max(this.#now - this.#receivedAt, 0) * playbackRate(snapshot.effects)
				: 0;
		const position = snapshot.positionMs + elapsed;
		return track.isStream ? position : Math.min(position, track.durationMs);
	});

	/** Time left on the sleep timer, counting down locally; `null` unless it runs on a timer. */
	readonly sleepRemainingMs = $derived.by(() => {
		const sleep = this.snapshot?.sleep ?? null;
		if (sleep?.kind !== 'timer') return null;
		return Math.max(sleep.remainingMs - Math.max(this.#now - this.#receivedAt, 0), 0);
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

	/** Calls `listener` whenever someone adds songs. Returns a function that stops it. */
	onTracksAdded(listener: (notice: TracksAddedNotice) => void): () => void {
		this.#addedListeners = [...this.#addedListeners, listener];
		return () => {
			this.#addedListeners = this.#addedListeners.filter((other) => other !== listener);
		};
	}

	/**
	 * Sends an action. On failure, `error` holds the reason to show.
	 * @returns whether the server accepted it, for a caller that showed its effect early.
	 */
	async send(action: PlayerAction): Promise<boolean> {
		const result = await postJson(
			resolve('/guilds/[guildId=snowflake]/player', { guildId: this.guildId }),
			action
		);
		this.error = result.ok ? null : result.error;
		return result.ok;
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
		if (event.data.type === 'tracksAdded') {
			for (const listener of this.#addedListeners) listener(event.data);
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
