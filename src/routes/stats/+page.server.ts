import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getPlayStats } from '#lib/server/history/history.ts';
import { gatewayGuildLookup } from '#lib/server/stats/gateway-guilds.ts';
import { collectUserStats } from '#lib/server/stats/user-stats.ts';
import { STATS_PERIOD_PARAM, statsPeriodSchema } from '#lib/types/stats.ts';

/** The signed-in person's own stats, across every server. Nobody else can load them. */
export const load: PageServerLoad = ({ locals, url }) => {
	const userId = locals.session?.user.id;
	if (userId === undefined) redirect(303, '/');
	const period = statsPeriodSchema.parse(url.searchParams.get(STATS_PERIOD_PARAM));
	return {
		stats: collectUserStats(getPlayStats(), userId, gatewayGuildLookup(), period, Date.now())
	};
};
