/** A server's statistics, for its members: who plays the most, and what. */
import { activityOf, periodSince } from './activity.ts';
import { topArtists, topTracks, TOP_LIMIT, type StatsSource } from './stats-lists.ts';
import type { GuildStats, StatsPeriod } from '#lib/types/stats.ts';

/** Gathers a server's stats for the period ending at `now`, from its play history. */
export function collectGuildStats(
	stats: StatsSource,
	guildId: string,
	period: StatsPeriod,
	now: number
): GuildStats {
	const scope = { guildId };
	const since = periodSince(period, now);
	const totals = stats.totals(scope, since);
	return {
		period,
		plays: totals.plays,
		listeners: totals.users,
		listenedMs: totals.listenedMs,
		activity: activityOf(stats.playsPerDay(scope, since), period, now),
		// Members see each other by name only: ids stay with the admins.
		topPeople: stats
			.topRequesters(scope, since, TOP_LIMIT)
			.map(({ name, plays }) => ({ name, plays })),
		topTracks: topTracks(stats, scope, since),
		topArtists: topArtists(stats, scope, since)
	};
}
