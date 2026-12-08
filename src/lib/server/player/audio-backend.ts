import type { Effects } from '#lib/types/effects.ts';
import type { Equalizer } from '#lib/types/equalizer.ts';
import type { Track } from '#lib/types/player.ts';

/**
 * Plays audio for one guild. The player calls it; it knows nothing about queues.
 * Implemented on top of Lavalink.
 *
 * Every `play` receives a `playId`. The implementation must report the end of that playback
 * (`GuildPlayer.handleTrackEnd`) and its position updates with the same id, so the player can
 * ignore late events from earlier playbacks. It must report only natural ends and failures,
 * never ends caused by `play` replacing a track or by `stop`.
 */
export interface AudioBackend {
	/**
	 * Starts `track` from the beginning, replacing whatever is playing.
	 * @param volume 0 to 100. Sent with every play so the backend never starts at its own default.
	 */
	play(track: Track, playId: number, volume: number): Promise<void>;
	stop(): Promise<void>;
	setPaused(paused: boolean): Promise<void>;
	seek(positionMs: number): Promise<void>;
	/** @param volume 0 to 100. */
	setVolume(volume: number): Promise<void>;
	/**
	 * Applies `equalizer` to everything played from now on, the current track included. It
	 * stays until replaced.
	 * @throws {AppError} `EQUALIZER_UNAVAILABLE` when the audio server has it turned off.
	 */
	setEqualizer(equalizer: Equalizer): Promise<void>;
	/**
	 * Applies `effects` like the equalizer: to the current track and the next ones, until
	 * replaced. Reported positions are in track time, so they already reflect the speed.
	 * @throws {AppError} `EFFECTS_UNAVAILABLE` when the audio server has a needed filter turned off.
	 */
	setEffects(effects: Effects): Promise<void>;
	/** Releases every resource. The backend is not used again afterwards. */
	destroy(): Promise<void>;
}
