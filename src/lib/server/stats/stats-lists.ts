/** The ranked lists every stats page shows, in the shape the web gets them. */
import type { PlayCount, PlayScope, PlayStats } from '../history/play-stats.ts';
import type { StatsArtist, StatsTrack } from '#lib/types/stats.ts';

/** Entries in each ranked list. */
export const TOP_LIMIT = 10;

/** The queries the stats pages use. */
export type StatsSource = Pick<
	PlayStats,
	'totals' | 'topTracks' | 'topArtists' | 'topRequesters' | 'playsPerGuild' | 'playsPerDay'
>;

export function topTracks(stats: StatsSource, scope: PlayScope, since: number): StatsTrack[] {
	return stats.topTracks(scope, since, TOP_LIMIT).map(({ track, playCount }) => ({
		title: track.title,
		author: track.author,
		artworkUrl: track.artworkUrl,
		plays: playCount
	}));
}

export function topArtists(stats: StatsSource, scope: PlayScope, since: number): StatsArtist[] {
	return stats
		.topArtists(scope, since, TOP_LIMIT)
		.map(({ id, plays }: PlayCount) => ({ name: id, plays }));
}
