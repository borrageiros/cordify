import type { TrackCatalog } from '../catalog/track-catalog.ts';
import type { HistoryRepository } from '../history/history-repository.ts';
import type { PlayStats } from '../history/play-stats.ts';
import type { PlayedTrack } from '../history/played-tracks.ts';
import type { Logger } from '../logger.ts';
import type { Recommender } from '../recommendations/recommender.ts';
import type { CatalogTrack } from '#lib/types/catalog.ts';

/** Tracks per home section. */
export const HOME_SECTION_SIZE = 12;
/** "Most played" counts plays in this window. */
export const MOST_PLAYED_WINDOW_MS = 30 * 24 * 60 * 60_000;

/** The sections of a guild's home page, built from its play history. */
export interface GuildHome {
	readonly recent: readonly CatalogTrack[];
	readonly mostPlayed: readonly CatalogTrack[];
}

/** Builds a guild's home, issuing catalog ids so the web can play any track shown. */
export function guildHome(
	history: Pick<HistoryRepository, 'recent'>,
	stats: Pick<PlayStats, 'topTracks'>,
	catalog: TrackCatalog,
	guildId: string,
	now: number
): GuildHome {
	const tracksOf = (played: readonly PlayedTrack[]) => played.map(({ track }) => track);
	return {
		recent: catalog.issueAll(tracksOf(history.recent(guildId, HOME_SECTION_SIZE))),
		mostPlayed: catalog.issueAll(
			tracksOf(stats.topTracks({ guildId }, now - MOST_PLAYED_WINDOW_MS, HOME_SECTION_SIZE))
		)
	};
}

/**
 * Recommendations for a guild's home, with catalog ids. Never rejects: the page streams it,
 * and a failure only hides the section.
 */
export async function recommendedFor(
	recommender: Recommender,
	catalog: TrackCatalog,
	guildId: string,
	log: Logger
): Promise<CatalogTrack[]> {
	try {
		return catalog.issueAll(await recommender.forGuild(guildId));
	} catch (error) {
		log.warn('could not load recommendations', { guildId, error });
		return [];
	}
}
