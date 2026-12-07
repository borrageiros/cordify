import type { TrackCatalog } from '../catalog/track-catalog.ts';
import { AppError } from '../errors.ts';
import type { PlayerService } from '../player/player-service.ts';
import type { CatalogTrack } from '#lib/types/catalog.ts';
import { MAX_QUERY_LENGTH } from '#lib/types/player-actions.ts';

/** Results shown for a text search. A playlist link shows all of its tracks. */
export const SEARCH_RESULT_LIMIT = 20;

export interface SearchTracksResult {
	readonly playlistName: string | null;
	readonly tracks: readonly CatalogTrack[];
}

/**
 * Searches for the web and issues catalog ids for the results.
 * @throws {AppError} `INVALID_REQUEST` for an overly long query, plus the errors of `PlayerService.search`.
 */
export async function searchTracks(
	players: PlayerService,
	catalog: TrackCatalog,
	guildId: string,
	query: string
): Promise<SearchTracksResult> {
	if (query.length > MAX_QUERY_LENGTH) throw new AppError('INVALID_REQUEST', 'query too long');
	const result = await players.search(guildId, query);
	const tracks =
		result.playlistName === null ? result.tracks.slice(0, SEARCH_RESULT_LIMIT) : result.tracks;
	return {
		playlistName: result.playlistName,
		tracks: catalog.issueAll(tracks)
	};
}
