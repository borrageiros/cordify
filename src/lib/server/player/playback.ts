/**
 * Playback state of one guild on top of its audio backend: status, volume, position and the id
 * of the current playback. Knows nothing about the queue.
 */
import { AppError } from '../errors.ts';
import type { AudioBackend } from './audio-backend.ts';
import { PositionClock } from './position-clock.ts';
import { NORMAL_EFFECTS, playbackRate, type Effects } from '#lib/types/effects.ts';
import { FLAT_EQUALIZER, type Equalizer } from '#lib/types/equalizer.ts';
import { MAX_VOLUME, type PlayerStatus, type Track } from '#lib/types/player.ts';

/** Volume of a new player, in percent: low, so joining a channel is never too loud. */
export const DEFAULT_VOLUME = 20;

export class Playback {
	readonly #backend: AudioBackend;
	readonly #clock = new PositionClock();
	#status: PlayerStatus = 'idle';
	#volume = DEFAULT_VOLUME;
	/** Flat on a new player: the equalizer lasts as long as the player, like the volume. */
	#equalizer: Equalizer = FLAT_EQUALIZER;
	#effects: Effects = NORMAL_EFFECTS;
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

	get equalizer(): Equalizer {
		return this.#equalizer;
	}

	get effects(): Effects {
		return this.#effects;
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

	/** Applies the equalizer. On failure the previous one stays, and the error is thrown. */
	async setEqualizer(equalizer: Equalizer): Promise<void> {
		await this.#backend.setEqualizer(equalizer);
		this.#equalizer = equalizer;
	}

	/**
	 * Applies the effects, and makes the position advance at their speed. On failure the
	 * previous ones stay, and the error is thrown.
	 */
	async setEffects(effects: Effects): Promise<void> {
		await this.#backend.setEffects(effects);
		this.#effects = effects;
		this.#clock.setRate(playbackRate(effects));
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
