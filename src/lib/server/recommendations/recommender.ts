/**
 * Recommendations per guild, from its recent history: tracks related to what was played
 * lately, without what was played lately.
 */
import type { HistoryRepository } from '../history/history-repository.ts';
import { interleave } from './interleave.ts';
import type { RelatedTracks } from './related-tracks.ts';
import type { Track } from '#lib/types/player.ts';
import { trackKey } from '#lib/utils/track-key.ts';

/** Recent tracks used as seeds for a guild's recommendations. */
export const SEED_COUNT = 3;
/** Most tracks recommended at once. */
export const RECOMMENDATION_LIMIT = 18;
/** Recently played tracks left out of recommendations. */
export const RECENT_EXCLUDED = 50;
export class Recommender {
	constructor(
		private readonly related: Pick<RelatedTracks, 'get'>,
		private readonly history: Pick<HistoryRepository, 'recent'>
	) {}

	/** Tracks for a guild's home: related to its last few plays, mixed together. */
	async forGuild(guildId: string): Promise<Track[]> {
		const seeds = this.history.recent(guildId, SEED_COUNT).map(({ track }) => track);
		const lists = await Promise.all(seeds.map((seed) => this.related.get(guildId, seed)));
		return this.#fresh(guildId, interleave(lists), RECOMMENDATION_LIMIT);
	}

	/** Tracks to play after `previous`, without recently played ones. */
	async after(guildId: string, previous: Track, limit: number): Promise<Track[]> {
		return this.#fresh(guildId, await this.related.get(guildId, previous), limit);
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
}
