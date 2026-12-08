import type { PageServerLoad } from './$types';
import { getPlayStats } from '#lib/server/history/history.ts';
import { collectGuildStats } from '#lib/server/stats/guild-stats.ts';
import { STATS_PERIOD_PARAM, statsPeriodSchema } from '#lib/types/stats.ts';

/** A server's stats, for any of its members. */
export const load: PageServerLoad = async ({ params, parent, url }) => {
	// The layout checks access; waiting for it keeps this data behind the same check.
	await parent();
	const period = statsPeriodSchema.parse(url.searchParams.get(STATS_PERIOD_PARAM));
	return { stats: collectGuildStats(getPlayStats(), params.guildId, period, Date.now()) };
};
