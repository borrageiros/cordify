/**
 * Tracks related to a seed, cached per seed for every guild: nodes are public and slow, and
 * autoplay, recommendations and radios ask for the same seeds again and again.
 */
import type { AudioProvider } from '../player/audio-provider.ts';
import type { Track } from '#lib/types/player.ts';
import { trackKey } from '#lib/utils/track-key.ts';

export const RELATED_TTL_MS = 30 * 60_000;
export const RELATED_CACHE_SIZE = 500;

interface CachedRelated {
	readonly tracks: Promise<readonly Track[]>;
	readonly expiresAt: number;
}

export class RelatedTracks {
	/** By seed key, oldest first. Promises, so concurrent requests share one lookup. */
	readonly #cache = new Map<string, CachedRelated>();

	constructor(
		private readonly provider: Pick<AudioProvider, 'related'>,
		private readonly now: () => number = Date.now
	) {}

	/** Tracks related to `seed`, found on the guild's node. Never throws, as `related` does not. */
	get(guildId: string, seed: Track): Promise<readonly Track[]> {
		const key = trackKey(seed);
		const cached = this.#cache.get(key);
		if (cached !== undefined && cached.expiresAt > this.now()) return cached.tracks;

		const tracks = this.provider.related(guildId, seed);
		this.#cache.delete(key);
		this.#cache.set(key, { tracks, expiresAt: this.now() + RELATED_TTL_MS });
		// Empty or failed answers usually mean a node hiccup: do not keep them for the whole TTL.
		tracks.then(
			(found) => {
				if (found.length === 0) this.#cache.delete(key);
			},
			() => this.#cache.delete(key)
		);
		for (const oldest of this.#cache.keys()) {
			if (this.#cache.size <= RELATED_CACHE_SIZE) break;
			this.#cache.delete(oldest);
		}
		return tracks;
	}
}
