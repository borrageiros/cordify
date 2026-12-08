import type { Player } from 'lavalink-client';
import { AppError } from '../errors.ts';
import type { AudioBackend } from '../player/audio-backend.ts';
import { toLavalinkBands } from './equalizer-bands.ts';
import { toLavalinkTrack } from './track-mapping.ts';
import type { Equalizer } from '#lib/types/equalizer.ts';
import type { Track } from '#lib/types/player.ts';

/** Name of the equalizer in the filters a node lists as enabled (`/v4/info`). */
const EQUALIZER_FILTER = 'equalizer';

/** Destroy reason used when the app destroys a player, to tell it apart from the library doing it. */
export const APP_DESTROY_REASON = 'AppDestroyed';

/** `AudioBackend` on top of a `lavalink-client` player. Events are wired by `LavalinkAudioProvider`. */
export class LavalinkBackend implements AudioBackend {
	/** @param isAlive whether the Lavalink player still exists; it may be destroyed by the library first. */
	constructor(
		private readonly player: Player,
		private readonly isAlive: () => boolean
	) {}

	async play(track: Track, playId: number, volume: number): Promise<void> {
		await this.player.play({ clientTrack: toLavalinkTrack(track, playId), paused: false, volume });
	}

	async stop(): Promise<void> {
		await this.player.stopPlaying(true, false);
	}

	async setPaused(paused: boolean): Promise<void> {
		await (paused ? this.player.pause() : this.player.resume());
	}

	async seek(positionMs: number): Promise<void> {
		await this.player.seek(positionMs);
	}

	async setVolume(volume: number): Promise<void> {
		await this.player.setVolume(volume);
	}

	/** Lavalink keeps the filter on the player across tracks, and the library moves it with it. */
	async setEqualizer(equalizer: Equalizer): Promise<void> {
		// Public nodes can turn filters off. A node whose info is not known yet gets the benefit
		// of the doubt.
		const filters = this.player.node.info?.filters;
		if (filters !== undefined && !filters.includes(EQUALIZER_FILTER)) {
			throw new AppError('EQUALIZER_UNAVAILABLE', 'the node has the equalizer turned off');
		}
		await this.player.filterManager.setEQ(toLavalinkBands(equalizer));
	}

	/** Destroys the Lavalink player, which also makes the bot leave the voice channel. */
	async destroy(): Promise<void> {
		if (!this.isAlive()) return;
		await this.player.destroy(APP_DESTROY_REASON, true);
	}
}
