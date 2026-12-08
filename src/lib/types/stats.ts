/**
 * Statistics pages: the admin panel, a server's stats and a person's own. The periods they
 * cover, and the pieces they share.
 */
import { z } from 'zod';

/** Periods the statistics cover, by name, in days. */
export const STATS_PERIODS = { week: 7, month: 30, year: 365 } as const;
export type StatsPeriod = keyof typeof STATS_PERIODS;
export const DEFAULT_STATS_PERIOD: StatsPeriod = 'month';
/** Query parameter of the stats pages that picks the period. */
export const STATS_PERIOD_PARAM = 'period';

/** The periods in the order the pages offer them. */
export const STATS_PERIOD_NAMES = [
	'week',
	'month',
	'year'
] as const satisfies readonly StatsPeriod[];
/** Reads the period from the query string; anything else is the default one. */
export const statsPeriodSchema = z.enum(STATS_PERIOD_NAMES).catch(DEFAULT_STATS_PERIOD);

/** Plays in one bucket of the activity chart: a day, or a month for the year. */
export interface ActivityBucket {
	/** Start of the bucket, epoch ms (UTC). */
	readonly startsAt: number;
	readonly plays: number;
}

export type ActivityUnit = 'day' | 'month';

/** The activity chart's data: every bucket of the period, by day or by month. */
export interface StatsActivity {
	readonly buckets: readonly ActivityBucket[];
	readonly unit: ActivityUnit;
}

export interface StatsTrack {
	readonly title: string;
	readonly author: string;
	readonly artworkUrl: string | null;
	readonly plays: number;
}

/** An artist, as the tracks name them. */
export interface StatsArtist {
	readonly name: string;
	readonly plays: number;
}

/** Someone who asked for tracks, with one of the names they had in the period. */
export interface StatsPerson {
	readonly id: string;
	readonly name: string;
	readonly plays: number;
}

/** A server in someone's stats. `name` is `null` when the bot is no longer in it. */
export interface StatsGuild {
	readonly id: string;
	readonly name: string | null;
	readonly iconUrl: string | null;
	readonly plays: number;
}

/** A server's statistics, for its members. People are shown by name, without their ids. */
export interface GuildStats {
	readonly period: StatsPeriod;
	readonly plays: number;
	/** People who asked for a track; autoplay is not one of them. */
	readonly listeners: number;
	/** Rough: a skipped track counts whole. */
	readonly listenedMs: number;
	readonly activity: StatsActivity;
	readonly topPeople: readonly Omit<StatsPerson, 'id'>[];
	readonly topTracks: readonly StatsTrack[];
	readonly topArtists: readonly StatsArtist[];
}

/** What one person asked for, across every server. Only they see it. */
export interface UserStats {
	readonly period: StatsPeriod;
	readonly plays: number;
	/** Rough: a skipped track counts whole. */
	readonly listenedMs: number;
	readonly guildCount: number;
	readonly activity: StatsActivity;
	readonly topTracks: readonly StatsTrack[];
	readonly topArtists: readonly StatsArtist[];
	readonly topGuilds: readonly StatsGuild[];
}
