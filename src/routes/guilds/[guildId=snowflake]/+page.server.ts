import type { PageServerLoad } from './$types';
import { getTrackCatalog } from '#lib/server/catalog/catalog.ts';
import { getBot } from '#lib/server/bot/bots.ts';
import { getHistory, getPlayStats } from '#lib/server/history/history.ts';
import { logger } from '#lib/server/logger.ts';
import { guildHome, recommendedFor } from '#lib/server/web/guild-home.ts';
import { GUILD_HISTORY_DEPENDENCY } from '#lib/types/realtime.ts';

export const load: PageServerLoad = async ({ params, parent, depends }) => {
	// The layout checks access; waiting for it keeps this data behind the same check.
	await parent();
	depends(GUILD_HISTORY_DEPENDENCY);
	const catalog = getTrackCatalog();
	return {
		home: guildHome(getHistory(), getPlayStats(), catalog, params.guildId, Date.now()),
		/** Not awaited: nodes can take seconds, so the page streams it in. */
		recommended: recommendedFor(getBot().recommender, catalog, params.guildId, logger)
	};
};
