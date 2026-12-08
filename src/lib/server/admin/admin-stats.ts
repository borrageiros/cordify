/**
 * Puts together the admin statistics from what each part of the app knows: the history for
 * the period, the gateway cache for servers and voice channels, the registry for players, and
 * the node pool. Pure: the caller gathers the sources (`admin-sources.ts`), so tests can fake
 * them.
 */
import { EVERYWHERE } from '../history/play-stats.ts';
import { activityOf, periodSince } from '../stats/activity.ts';
import { topTracks, TOP_LIMIT, type StatsSource } from '../stats/stats-lists.ts';
import type { AdminGuild, AdminNode, AdminPlayer, AdminStats } from '#lib/types/admin.ts';
import type { PlayerSnapshot } from '#lib/types/player.ts';
import type { StatsPeriod } from '#lib/types/stats.ts';

/** A server as the gateway cache has it. */
export interface CachedGuild {
	readonly id: string;
	readonly name: string;
	readonly iconUrl: string | null;
	readonly memberCount: number;
	/** Epoch ms. */
	readonly joinedAt: number;
}

export interface AdminSources {
	readonly history: StatsSource;
	readonly guilds: readonly CachedGuild[];
	readonly players: readonly PlayerSnapshot[];
	/** The name of a voice channel, if known, and the people (not bots) in it. */
	readonly voiceChannel: (
		guildId: string,
		channelId: string
	) => { readonly name: string | null; readonly listeners: number };
	readonly nodes: readonly AdminNode[];
	readonly sessions: number;
	readonly favorites: number;
	readonly playlists: number;
	readonly uptimeMs: number;
	readonly memoryBytes: number;
}

export function collectAdminStats(
	sources: AdminSources,
	period: StatsPeriod,
	now: number
): AdminStats {
	const { history } = sources;
	const since = periodSince(period, now);
	const totals = history.totals(EVERYWHERE, since);
	// Every guild with plays in the period, so the full list has a count for each one.
	const plays = new Map(
		history
			.playsPerGuild(EVERYWHERE, since, totals.guilds)
			.map(({ id, plays: count }) => [id, count])
	);
	const cached = new Map(sources.guilds.map((guild) => [guild.id, guild]));
	const guildOf = (id: string): AdminGuild => adminGuild(id, cached.get(id), plays.get(id) ?? 0);

	const players = sources.players.map((snapshot): AdminPlayer => {
		const channel = sources.voiceChannel(snapshot.guildId, snapshot.voiceChannelId);
		const track = snapshot.current?.track ?? null;
		return {
			guild: guildOf(snapshot.guildId),
			channelName: channel.name,
			listeners: channel.listeners,
			status: snapshot.status,
			title: track?.title ?? null,
			author: track?.author ?? null,
			upcoming: snapshot.upcoming.length
		};
	});

	return {
		period,
		generatedAt: now,
		overview: {
			guilds: sources.guilds.length,
			members: sources.guilds.reduce((sum, guild) => sum + guild.memberCount, 0),
			playingGuilds: players.filter((player) => player.status === 'playing').length,
			listeners: players.reduce((sum, player) => sum + player.listeners, 0),
			plays: totals.plays,
			users: totals.users,
			activeGuilds: totals.guilds,
			nodes: sources.nodes.length,
			sessions: sources.sessions,
			uptimeMs: sources.uptimeMs,
			memoryBytes: sources.memoryBytes,
			favorites: sources.favorites,
			playlists: sources.playlists
		},
		players,
		guilds: sources.guilds.map(({ id }) => guildOf(id)).sort((a, b) => b.plays - a.plays),
		topGuilds: [...plays.keys()].slice(0, TOP_LIMIT).map(guildOf),
		topUsers: history.topRequesters(EVERYWHERE, since, TOP_LIMIT),
		topTracks: topTracks(history, EVERYWHERE, since),
		activity: activityOf(history.playsPerDay(EVERYWHERE, since), period, now),
		nodes: sources.nodes
	};
}

/** A guild for the admin page; one the bot left is only known by its id. */
function adminGuild(id: string, cached: CachedGuild | undefined, plays: number): AdminGuild {
	return {
		id,
		name: cached?.name ?? null,
		iconUrl: cached?.iconUrl ?? null,
		memberCount: cached?.memberCount ?? null,
		joinedAt: cached?.joinedAt ?? null,
		plays
	};
}
