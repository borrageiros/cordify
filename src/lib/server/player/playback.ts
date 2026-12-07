/**
 * Playback state of one guild on top of its audio backend: status, volume, position and the id
 * of the current playback. Knows nothing about the queue.
 */
import { AppError } from '../errors.ts';
import type { AudioBackend } from './audio-backend.ts';
import { PositionClock } from './position-clock.ts';
import { MAX_VOLUME, type PlayerStatus, type Track } from '#lib/types/player.ts';

/** Volume of a new player: half of `MAX_VOLUME`, so joining a channel is never too loud. */
export const DEFAULT_VOLUME = MAX_VOLUME / 2;

export class Playback {
	readonly #backend: AudioBackend;
	readonly #clock = new PositionClock();
	#status: PlayerStatus = 'idle';
	#volume = DEFAULT_VOLUME;
	#playId = 0;

	constructor(backend: AudioBackend) {
		this.#backend = backend;
	}

	get status(): PlayerStatus {
		return this.#status;
	}

	get volume(): number {
		return this.#volume;
	}

	/** Whether `playId` is the current playback, to discard late backend events. */
	isCurrent(playId: number): boolean {
		return playId === this.#playId;
	}

	/** Position in `track`, never past its end unless it is a stream. */
	positionMs(track: Track | undefined): number {
		if (track === undefined) return 0;
		return Math.round(this.#clock.read(track.isStream ? undefined : track.durationMs));
	}

	/** Plays `track` from the start. On failure the status is left unchanged and the error is thrown. */
	async start(track: Track): Promise<void> {
		this.#playId += 1;
		await this.#backend.play(track, this.#playId, this.#volume);
		this.#status = 'playing';
		this.#clock.set(0);
		this.#clock.start();
	}

	/** Stops playback. Events from the stopped playback are ignored from now on. */
	async stop(): Promise<void> {
		const wasActive = this.#status !== 'idle';
		this.#playId += 1;
		this.#status = 'idle';
		this.#clock.reset();
		if (wasActive) await this.#backend.stop();
	}

	/** Does nothing unless playing. */
	async pause(): Promise<void> {
		if (this.#status !== 'playing') return;
		await this.#backend.setPaused(true);
		this.#clock.pause();
		this.#status = 'paused';
	}

	/** Does nothing unless paused. */
	async resume(): Promise<void> {
		if (this.#status !== 'paused') return;
		await this.#backend.setPaused(false);
		this.#clock.start();
		this.#status = 'playing';
	}

	/**
	 * Jumps to `positionMs` in `track`, clamped to its duration.
	 * @throws {AppError} `NOT_SEEKABLE` for live streams.
	 */
	async seek(track: Track, positionMs: number): Promise<void> {
		if (track.isStream) throw new AppError('NOT_SEEKABLE', 'cannot seek a stream');
		const clamped = Math.min(Math.max(Math.round(positionMs), 0), track.durationMs);
		await this.#backend.seek(clamped);
		this.#clock.set(clamped);
	}

	/** Sets the volume, clamped to 0..`MAX_VOLUME`. */
	async setVolume(volume: number): Promise<void> {
		const clamped = Math.min(Math.max(Math.round(volume), 0), MAX_VOLUME);
		await this.#backend.setVolume(clamped);
		this.#volume = clamped;
	}

	/** Syncs the position with the backend's report for playback `playId`. */
	updatePosition(playId: number, positionMs: number): void {
		if (!this.isCurrent(playId) || this.#status !== 'playing') return;
		this.#clock.set(positionMs);
	}

	destroy(): Promise<void> {
		return this.#backend.destroy();
	}
}
