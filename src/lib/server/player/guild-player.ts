/**
 * The player of one guild: the single source of truth for its queue and playback.
 * Every operation runs through a serial runner, so a Discord command and a web action arriving
 * at the same time never interleave. After each operation, subscribers get the new snapshot.
 */
import { AppError } from '../errors.ts';
import type { Logger } from '../logger.ts';
import type { AudioBackend } from './audio-backend.ts';
import { NO_AUTOPLAY, type AutoplaySource } from './autoplay.ts';
import { Playback } from './playback.ts';
import * as queueOps from './queue.ts';
import { SleepTimer } from './sleep-timer.ts';
import { EMPTY_QUEUE, type AdvanceReason, type QueueState } from './queue.ts';
import {
	AUTOPLAY_REQUESTER,
	MAX_QUEUE_SIZE,
	type LoopMode,
	type PlayerSnapshot,
	type QueueEntry,
	type QueuePosition,
	type Requester,
	type Track
} from '#lib/types/player.ts';
import type { Effects } from '#lib/types/effects.ts';
import type { Equalizer } from '#lib/types/equalizer.ts';
import type { SleepChoice } from '#lib/types/sleep-timer.ts';
import { createSerialRunner } from '#lib/utils/serial-runner.ts';

/** Past this position, "previous" restarts the current track instead of going back. */
export const RESTART_THRESHOLD_MS = 5_000;

export type PlayerEvent =
	| { readonly kind: 'stateChanged'; readonly snapshot: PlayerSnapshot }
	/** A track began playing, including restarts of the same entry (track loop, previous). */
	| { readonly kind: 'trackStarted'; readonly entry: QueueEntry }
	| { readonly kind: 'trackFailed'; readonly entry: QueueEntry; readonly error: unknown }
	/** Someone added tracks, from Discord or the web. Autoplay's additions are not reported. */
	| {
			readonly kind: 'tracksAdded';
			readonly entries: readonly QueueEntry[];
			readonly position: QueuePosition;
	  }
	| { readonly kind: 'destroyed'; readonly guildId: string };

export type PlayerListener = (event: PlayerEvent) => void;

export type TrackEndReason = 'finished' | 'failed';

export interface GuildPlayerOptions {
	readonly guildId: string;
	readonly voiceChannelId: string;
	readonly backend: AudioBackend;
	readonly logger: Logger;
	readonly random?: () => number;
	readonly createEntryId?: () => string;
	/** Off when left out. */
	readonly autoplay?: AutoplaySource;
	/** Called when the sleep timer goes off, to make the bot leave. */
	readonly onSleep?: () => void;
}

export class GuildPlayer {
	readonly guildId: string;
	readonly voiceChannelId: string;

	readonly #playback: Playback;
	readonly #log: Logger;
	readonly #random: () => number;
	readonly #createEntryId: () => string;
	readonly #autoplay: AutoplaySource;
	readonly #serial = createSerialRunner();
	readonly #listeners = new Set<PlayerListener>();
	readonly #sleep: SleepTimer;
	#queue: QueueState = EMPTY_QUEUE;
	#destroyed = false;

	constructor(options: GuildPlayerOptions) {
		this.guildId = options.guildId;
		this.voiceChannelId = options.voiceChannelId;
		this.#playback = new Playback(options.backend);
		this.#log = options.logger;
		this.#random = options.random ?? Math.random;
		this.#createEntryId = options.createEntryId ?? (() => crypto.randomUUID());
		this.#autoplay = options.autoplay ?? NO_AUTOPLAY;
		const onSleep = options.onSleep ?? ((): void => undefined);
		this.#sleep = new SleepTimer(() => {
			this.#log.info('sleep timer went off', { guildId: this.guildId });
			onSleep();
		});
	}

	/** Listens to player events. Returns a function that stops listening. */
	subscribe(listener: PlayerListener): () => void {
		this.#listeners.add(listener);
		return () => this.#listeners.delete(listener);
	}

	snapshot(): PlayerSnapshot {
		return {
			guildId: this.guildId,
			voiceChannelId: this.voiceChannelId,
			status: this.#playback.status,
			current: this.#queue.current,
			positionMs: this.#playback.positionMs(this.#queue.current?.track),
			positionUpdatedAt: Date.now(),
			upcoming: [...this.#queue.upcoming],
			hasPrevious: this.#queue.history.length > 0,
			loop: this.#queue.loop,
			volume: this.#playback.volume,
			equalizer: this.#playback.equalizer,
			effects: this.#playback.effects,
			sleep: this.#sleep.state(),
			autoplay: this.#autoplay.isEnabled(this.guildId)
		};
	}

	/**
	 * Adds tracks at `position` and starts playing if nothing was. `now` puts them first and
	 * skips the current track, so the first one plays right away.
	 */
	enqueue(
		tracks: readonly Track[],
		requester: Requester,
		position: QueuePosition = 'last'
	): Promise<QueueEntry[]> {
		return this.#run(async () => {
			const entries = tracks.map((track) => ({ entryId: this.#createEntryId(), track, requester }));
			this.#queue = queueOps.enqueue(this.#queue, entries, { next: position !== 'last' });
			this.#emit({ kind: 'tracksAdded', entries, position });
			if (this.#queue.current === null || position === 'now') await this.#advanceAndPlay('skipped');
			return entries;
		});
	}

	skip(): Promise<void> {
		return this.#run(async () => {
			this.#requireCurrent();
			await this.#advanceAndPlay('skipped');
		});
	}

	/** Restarts the current track if it is past `RESTART_THRESHOLD_MS`, otherwise plays the previous one. */
	previous(): Promise<void> {
		return this.#run(async () => {
			const track = this.#queue.current?.track;
			if (track !== undefined && this.#playback.positionMs(track) > RESTART_THRESHOLD_MS) {
				await this.#playback.seek(track, 0);
				return;
			}
			this.#queue = queueOps.rewind(this.#queue);
			await this.#playCurrent();
		});
	}

	pause(): Promise<void> {
		return this.#run(() => {
			this.#requireCurrent();
			return this.#playback.pause();
		});
	}

	resume(): Promise<void> {
		return this.#run(() => {
			this.#requireCurrent();
			return this.#playback.resume();
		});
	}

	/** Stops playback and empties the queue. The bot stays in the channel. */
	stop(): Promise<void> {
		return this.#run(() => {
			this.#queue = queueOps.resetQueue(this.#queue);
			return this.#playback.stop();
		});
	}

	/**
	 * Jumps to `positionMs`, clamped to the track duration.
	 * @throws {AppError} `NOTHING_PLAYING`, or `NOT_SEEKABLE` for live streams.
	 */
	seek(positionMs: number): Promise<void> {
		return this.#run(() => this.#playback.seek(this.#requireCurrent().track, positionMs));
	}

	setVolume(volume: number): Promise<void> {
		return this.#run(() => this.#playback.setVolume(volume));
	}

	setEqualizer(equalizer: Equalizer): Promise<void> {
		return this.#run(() => this.#playback.setEqualizer(equalizer));
	}

	setEffects(effects: Effects): Promise<void> {
		return this.#run(() => this.#playback.setEffects(effects));
	}

	/**
	 * Sets the sleep timer: a length, the end of the current track, or off.
	 * @throws {AppError} `NOTHING_PLAYING` for the end of the track when there is none.
	 */
	setSleepTimer(choice: SleepChoice): Promise<void> {
		return this.#run(() => {
			if (choice === 'endOfTrack') this.#requireCurrent();
			this.#sleep.set(choice);
			return Promise.resolve();
		});
	}

	setLoop(loop: LoopMode): Promise<void> {
		return this.#update((queue) => queueOps.setLoop(queue, loop));
	}

	/** Turns autoplay on or off for the guild. The setting outlives the player. */
	setAutoplay(enabled: boolean): Promise<void> {
		return this.#run(() => {
			this.#autoplay.setEnabled(this.guildId, enabled);
			return Promise.resolve();
		});
	}

	shuffle(): Promise<void> {
		return this.#update((queue) => queueOps.shuffle(queue, this.#random));
	}

	move(entryId: string, toIndex: number): Promise<void> {
		return this.#update((queue) => queueOps.move(queue, entryId, toIndex));
	}

	/**
	 * Plays an upcoming entry now, skipping the current one. The entries that were before it stay
	 * in the queue, after it.
	 * @throws {AppError} `QUEUE_ENTRY_NOT_FOUND`.
	 */
	jumpTo(entryId: string): Promise<void> {
		return this.#run(async () => {
			this.#queue = queueOps.move(this.#queue, entryId, 0);
			await this.#advanceAndPlay('skipped');
		});
	}

	remove(entryId: string): Promise<void> {
		return this.#update((queue) => queueOps.remove(queue, entryId));
	}

	/** Empties the upcoming entries; the current track keeps playing. */
	clear(): Promise<void> {
		return this.#update(queueOps.clearUpcoming);
	}

	/**
	 * Called by the audio backend when playback `playId` ends on its own.
	 * Events for an earlier playback are ignored. Never rejects: failures are logged.
	 */
	handleTrackEnd(playId: number, reason: TrackEndReason, error?: unknown): Promise<void> {
		return this.#run(async () => {
			if (!this.#playback.isCurrent(playId)) return;
			// The bot is about to leave, so the next track would only start and be cut.
			if (reason === 'finished' && this.#sleep.trackEnded()) return;
			const entry = this.#queue.current;
			if (reason === 'failed' && entry !== null) this.#reportFailure(entry, error);
			await this.#advanceAndPlay(reason === 'failed' ? 'skipped' : 'finished');
		}).catch((caught: unknown) => {
			this.#log.error('failed to handle track end', { guildId: this.guildId, error: caught });
		});
	}

	/** Called by the audio backend with the real position of playback `playId`. */
	handlePositionUpdate(playId: number, positionMs: number): void {
		this.#playback.updatePosition(playId, positionMs);
	}

	/** Stops everything and releases the backend. Later operations fail with `PLAYER_UNAVAILABLE`. */
	destroy(): Promise<void> {
		return this.#serial.run(async () => {
			if (this.#destroyed) return;
			this.#destroyed = true;
			this.#sleep.clear();
			try {
				await this.#playback.destroy();
			} finally {
				this.#emit({ kind: 'destroyed', guildId: this.guildId });
				this.#listeners.clear();
			}
		});
	}

	/** Runs an operation in order with the others, then publishes the new state. */
	#run<T>(operation: () => Promise<T>): Promise<T> {
		return this.#serial.run(async () => {
			if (this.#destroyed) throw new AppError('PLAYER_UNAVAILABLE', 'player destroyed');
			try {
				return await operation();
			} finally {
				this.#emit({ kind: 'stateChanged', snapshot: this.snapshot() });
			}
		});
	}

	#update(change: (queue: QueueState) => QueueState): Promise<void> {
		return this.#run(() => {
			this.#queue = change(this.#queue);
			return Promise.resolve();
		});
	}

	#requireCurrent(): QueueEntry {
		const { current } = this.#queue;
		if (current === null) throw new AppError('NOTHING_PLAYING', 'no current track');
		return current;
	}

	async #advanceAndPlay(reason: AdvanceReason): Promise<void> {
		const ended = this.#queue.current;
		this.#queue = queueOps.advance(this.#queue, reason);
		if (this.#queue.current === null && ended !== null)
			await this.#continueWithAutoplay(ended.track);
		await this.#playCurrent();
	}

	/** When the queue has just run out, queues and starts what autoplay suggests, if it is on. */
	async #continueWithAutoplay(previous: Track): Promise<void> {
		if (!this.#autoplay.isEnabled(this.guildId)) return;
		let tracks: readonly Track[];
		try {
			tracks = await this.#autoplay.next(this.guildId, previous);
		} catch (error) {
			this.#log.warn('autoplay failed', { guildId: this.guildId, error });
			return;
		}
		const entries = tracks
			.slice(0, MAX_QUEUE_SIZE)
			.map((track) => ({ entryId: this.#createEntryId(), track, requester: AUTOPLAY_REQUESTER }));
		if (entries.length === 0) return;
		this.#queue = queueOps.advance(queueOps.enqueue(this.#queue, entries), 'skipped');
	}

	/**
	 * Plays the current entry. Entries that fail to start are reported and skipped, at most once
	 * each, so a looping queue of broken tracks cannot spin forever.
	 */
	async #playCurrent(): Promise<void> {
		const attempts = this.#queue.upcoming.length + 1;
		for (let attempt = 0; attempt < attempts; attempt++) {
			const entry = this.#queue.current;
			if (entry === null) break;
			try {
				await this.#playback.start(entry.track);
				this.#emit({ kind: 'trackStarted', entry });
				return;
			} catch (error) {
				this.#reportFailure(entry, error);
				this.#queue = queueOps.advance(this.#queue, 'skipped');
			}
		}
		if (this.#queue.current !== null) this.#queue = queueOps.resetQueue(this.#queue);
		await this.#playback.stop();
	}

	#reportFailure(entry: QueueEntry, error: unknown): void {
		this.#log.warn('track failed', { guildId: this.guildId, title: entry.track.title, error });
		this.#emit({ kind: 'trackFailed', entry, error });
	}

	#emit(event: PlayerEvent): void {
		for (const listener of this.#listeners) {
			try {
				listener(event);
			} catch (error) {
				this.#log.error('player listener failed', { guildId: this.guildId, error });
			}
		}
	}
}
