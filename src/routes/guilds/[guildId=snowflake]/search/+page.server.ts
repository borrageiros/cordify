import type { PageServerLoad } from './$types';
import { getBot } from '#lib/server/bot/bots.ts';
import { getTrackCatalog } from '#lib/server/catalog/catalog.ts';
import { logger } from '#lib/server/logger.ts';
import { toWebError } from '#lib/server/web/error-response.ts';
import { searchTracks } from '#lib/server/web/search-tracks.ts';
import { SEARCH_QUERY_PARAM } from '#lib/types/player-actions.ts';

export const load: PageServerLoad = async ({ params, parent, url }) => {
	// The layout checks access; waiting for it keeps this data behind the same check.
	await parent();
	const query = url.searchParams.get(SEARCH_QUERY_PARAM)?.trim() ?? '';
	if (query === '') return { query, result: null, error: null };

	try {
		const result = await searchTracks(getBot().players, getTrackCatalog(), params.guildId, query);
		return { query, result, error: null };
	} catch (error) {
		return { query, result: null, error: toWebError(error, logger, { guildId: params.guildId }) };
	}
};
