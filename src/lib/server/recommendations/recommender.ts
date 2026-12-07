/**
 * Recommendations per guild, from its recent history: tracks related to what was played
 * lately, without what was played lately. Related tracks are cached per seed, because nodes
 * are public and slow, and the same seeds come up again and again.
 */
import type { HistoryRepository } from '../history/history-repository.ts';
import type { AudioProvider } from '../player/audio-provider.ts';
import type { Track } from '#lib/types/player.ts';
import { trackKey } from '#lib/utils/track-key.ts';

/** Recent tracks used as seeds for a guild's recommendations. */
export const SEED_COUNT = 3;
/** Most tracks recommended at once. */
export const RECOMMENDATION_LIMIT = 18;
/** Recently played tracks left out of recommendations. */
export const RECENT_EXCLUDED = 50;
export const RELATED_TTL_MS = 30 * 60_000;
export const RELATED_CACHE_SIZE = 500;

interface CachedRelated {
	readonly tracks: Promise<readonly Track[]>;
	readonly expiresAt: number;
}

export class Recommender {
	/** By seed key, oldest first. Promises, so concurrent requests share one lookup. */
	readonly #related = new Map<string, CachedRelated>();

	constructor(
		private readonly provider: Pick<AudioProvider, 'related'>,
		private readonly history: HistoryRepository,
		private readonly now: () => number = Date.now
	) {}

	/** Tracks for a guild's home: related to its last few plays, mixed together. */
	async forGuild(guildId: string): Promise<Track[]> {
		const seeds = this.history.recent(guildId, SEED_COUNT).map(({ track }) => track);
		const lists = await Promise.all(seeds.map((seed) => this.#relatedTo(guildId, seed)));
		return this.#fresh(guildId, interleave(lists), RECOMMENDATION_LIMIT);
	}

	/** Tracks to play after `previous`, without recently played ones. */
	async after(guildId: string, previous: Track, limit: number): Promise<Track[]> {
		return this.#fresh(guildId, await this.#relatedTo(guildId, previous), limit);
	}

	#fresh(guildId: string, tracks: readonly Track[], limit: number): Track[] {
		const seen = new Set(
			this.history.recent(guildId, RECENT_EXCLUDED).map(({ track }) => trackKey(track))
		);
		const fresh: Track[] = [];
		for (const track of tracks) {
			const key = trackKey(track);
			if (seen.has(key)) continue;
			seen.add(key);
			fresh.push(track);
			if (fresh.length === limit) break;
		}
		return fresh;
	}

	#relatedTo(guildId: string, seed: Track): Promise<readonly Track[]> {
		const key = trackKey(seed);
		const cached = this.#related.get(key);
		if (cached !== undefined && cached.expiresAt > this.now()) return cached.tracks;

		const tracks = this.provider.related(guildId, seed);
		this.#related.delete(key);
		this.#related.set(key, { tracks, expiresAt: this.now() + RELATED_TTL_MS });
		// Empty or failed answers usually mean a node hiccup: do not keep them for the whole TTL.
		tracks.then(
			(found) => {
				if (found.length === 0) this.#related.delete(key);
			},
			() => this.#related.delete(key)
		);
		for (const oldest of this.#related.keys()) {
			if (this.#related.size <= RELATED_CACHE_SIZE) break;
			this.#related.delete(oldest);
		}
		return tracks;
	}
}

/** Takes one from each list in turn, so no single seed dominates. */
function interleave(lists: readonly (readonly Track[])[]): Track[] {
	const longest = Math.max(0, ...lists.map((list) => list.length));
	const mixed: Track[] = [];
	for (let i = 0; i < longest; i++) {
		for (const list of lists) {
			const track = list[i];
			if (track !== undefined) mixed.push(track);
		}
	}
	return mixed;
}
