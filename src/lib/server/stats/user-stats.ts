/** What one person asked for, across every server: their own stats page. */
import { activityOf, periodSince } from './activity.ts';
import { topArtists, topTracks, TOP_LIMIT, type StatsSource } from './stats-lists.ts';
import type { StatsGuild, StatsPeriod, UserStats } from '#lib/types/stats.ts';

/** A server's name and icon, if the bot is still in it. */
export type GuildLookup = (guildId: string) => Omit<StatsGuild, 'plays'> | undefined;

/**
 * Gathers what `userId` asked for in the period ending at `now`, on every server. Servers the bot
 * left have no name, as only their id is stored.
 */
export function collectUserStats(
	stats: StatsSource,
	userId: string,
	guildOf: GuildLookup,
	period: StatsPeriod,
	now: number
): UserStats {
	const scope = { requesterId: userId };
	const since = periodSince(period, now);
	const totals = stats.totals(scope, since);
	return {
		period,
		plays: totals.plays,
		listenedMs: totals.listenedMs,
		guildCount: totals.guilds,
		activity: activityOf(stats.playsPerDay(scope, since), period, now),
		topTracks: topTracks(stats, scope, since),
		topArtists: topArtists(stats, scope, since),
		topGuilds: stats.playsPerGuild(scope, since, TOP_LIMIT).map(({ id, plays }) => ({
			...(guildOf(id) ?? { id, name: null, iconUrl: null }),
			plays
		}))
	};
}
