/** The admin statistics page (`/admin`): what the server sends. */
import type { PlayerStatus } from './player.ts';
import type { StatsActivity, StatsPeriod, StatsPerson, StatsTrack } from './stats.ts';

/** Headline numbers. Plays and users are for the period; the rest is right now. */
export interface AdminOverview {
	readonly guilds: number;
	readonly members: number;
	readonly playingGuilds: number;
	/** People in the voice channels where the bot is, bots left out. */
	readonly listeners: number;
	readonly plays: number;
	readonly users: number;
	/** Guilds with at least one play in the period. */
	readonly activeGuilds: number;
	readonly nodes: number;
	readonly sessions: number;
	readonly uptimeMs: number;
	readonly memoryBytes: number;
	readonly favorites: number;
	readonly playlists: number;
}

/** A server, from the gateway cache. `name` is `null` for one the bot is no longer in. */
export interface AdminGuild {
	readonly id: string;
	readonly name: string | null;
	readonly iconUrl: string | null;
	readonly memberCount: number | null;
	/** When the bot joined, epoch ms. */
	readonly joinedAt: number | null;
	readonly plays: number;
}

/** A player right now. */
export interface AdminPlayer {
	readonly guild: AdminGuild;
	readonly channelName: string | null;
	readonly listeners: number;
	readonly status: PlayerStatus;
	readonly title: string | null;
	readonly author: string | null;
	readonly upcoming: number;
}

/** A connected Lavalink node, from its own statistics. */
export interface AdminNode {
	readonly id: string;
	readonly players: number;
	readonly playingPlayers: number;
	/** Lavalink's share of the node's CPU, 0 to 100. */
	readonly cpuPercent: number;
	readonly uptimeMs: number;
}

export interface AdminStats {
	readonly period: StatsPeriod;
	/** Epoch ms. */
	readonly generatedAt: number;
	readonly overview: AdminOverview;
	readonly players: readonly AdminPlayer[];
	/** Every server the bot is in, most played first. */
	readonly guilds: readonly AdminGuild[];
	readonly topGuilds: readonly AdminGuild[];
	readonly topUsers: readonly StatsPerson[];
	readonly topTracks: readonly StatsTrack[];
	readonly activity: StatsActivity;
	readonly nodes: readonly AdminNode[];
}
