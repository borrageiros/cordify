import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { adminSources } from '#lib/server/admin/admin-sources.ts';
import { collectAdminStats } from '#lib/server/admin/admin-stats.ts';
import { isAdmin } from '#lib/server/admin/admins.ts';
import { STATS_PERIOD_PARAM, statsPeriodSchema } from '#lib/types/stats.ts';

/** The admin statistics. Anyone who is not an admin gets a 404, so the page is not revealed. */
export const load: PageServerLoad = ({ locals, url }) => {
	const userId = locals.session?.user.id;
	if (userId === undefined || !isAdmin(userId)) error(404, 'Not found');
	const period = statsPeriodSchema.parse(url.searchParams.get(STATS_PERIOD_PARAM));
	return { stats: collectAdminStats(adminSources(), period, Date.now()) };
};
