/**
 * Statistics over the play history, for one scope: every guild (the admin panel), one guild
 * (its stats page) or one person (their own stats). Every query counts plays since a time.
 */
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import type { Logger } from '../logger.ts';
import { PLAYED_TRACKS, readPlayedTracks, type PlayedTrack } from './played-tracks.ts';
import { AUTOPLAY_REQUESTER } from '#lib/types/player.ts';

/** Which plays to count. Empty for all of them. */
export interface PlayScope {
	readonly guildId?: string;
	/** The person who asked for the tracks. */
	readonly requesterId?: string;
}

export const EVERYWHERE: PlayScope = {};

export interface PlayTotals {
	readonly plays: number;
	/** People who asked for a track; autoplay is not one of them. */
	readonly users: number;
	readonly guilds: number;
	/**
	 * The length of every track played, streams left out. A rough listening time: a skipped
	 * track counts whole.
	 */
	readonly listenedMs: number;
}

/** How many plays a guild, an artist or a person had. */
export interface PlayCount {
	readonly id: string;
	readonly plays: number;
}

/** A person's plays, with one of the names they had in the period. */
export interface RequesterCount extends PlayCount {
	readonly name: string;
}

/** Plays in one UTC day; `day` is days since the epoch. */
export interface DailyPlays {
	readonly day: number;
	readonly plays: number;
}

export const DAY_MS = 24 * 60 * 60_000;

const totalsRowSchema = z.object({
	plays: z.number().int(),
	users: z.number().int(),
	guilds: z.number().int(),
	listened_ms: z.number().nullable()
});
const countRowSchema = z.object({ id: z.string(), plays: z.number().int() });
const requesterRowSchema = countRowSchema.extend({ name: z.string() });
const dailyRowSchema = z.object({ day: z.number().int(), plays: z.number().int() });

/** Track fields read from the stored JSON. */
const AUTHOR = `json_extract(t.data, '$.author')`;
const LISTENED = `CASE WHEN json_extract(t.data, '$.isStream') THEN 0
	ELSE json_extract(t.data, '$.durationMs') END`;

/** The WHERE clause of `scope` since `since`, over `plays p`, with its parameters. */
function where(scope: PlayScope, since: number): { sql: string; params: (string | number)[] } {
	const clauses = ['p.played_at >= ?'];
	const params: (string | number)[] = [since];
	if (scope.guildId !== undefined) {
		clauses.push('p.guild_id = ?');
		params.push(scope.guildId);
	}
	if (scope.requesterId !== undefined) {
		clauses.push('p.requester_id = ?');
		params.push(scope.requesterId);
	}
	return { sql: `WHERE ${clauses.join(' AND ')}`, params };
}

export class PlayStats {
	constructor(
		private readonly db: DatabaseSync,
		private readonly log: Logger
	) {}

	totals(scope: PlayScope, since: number): PlayTotals {
		const filter = where(scope, since);
		const row = totalsRowSchema.parse(
			this.db
				.prepare(
					`SELECT COUNT(*) AS plays,
					   COUNT(DISTINCT CASE WHEN p.requester_id != ? THEN p.requester_id END) AS users,
					   COUNT(DISTINCT p.guild_id) AS guilds,
					   SUM(${LISTENED}) AS listened_ms
					 FROM plays p JOIN tracks t ON t.id = p.track_id ${filter.sql}`
				)
				.get(AUTOPLAY_REQUESTER.id, ...filter.params)
		);
		return {
			plays: row.plays,
			users: row.users,
			guilds: row.guilds,
			listenedMs: row.listened_ms ?? 0
		};
	}

	/** The most played tracks, most first; ties go to the most recent. */
	topTracks(scope: PlayScope, since: number, limit: number): PlayedTrack[] {
		const filter = where(scope, since);
		return readPlayedTracks(
			this.db,
			this.log,
			`${PLAYED_TRACKS} ${filter.sql}
			 GROUP BY p.track_id
			 ORDER BY play_count DESC, last_played_at DESC
			 LIMIT ?`,
			[...filter.params, limit]
		);
	}

	/**
	 * Artists, as the tracks name them, by plays, most first. `id` is the artist's name; it groups
	 * by position, since `id` alone would name the tracks' column.
	 */
	topArtists(scope: PlayScope, since: number, limit: number): PlayCount[] {
		const filter = where(scope, since);
		return this.db
			.prepare(
				`SELECT ${AUTHOR} AS id, COUNT(*) AS plays
				 FROM plays p JOIN tracks t ON t.id = p.track_id ${filter.sql}
				 GROUP BY 1
				 ORDER BY plays DESC, id
				 LIMIT ?`
			)
			.all(...filter.params, limit)
			.map((raw) => countRowSchema.parse(raw));
	}

	/** Guilds by plays, most first. */
	playsPerGuild(scope: PlayScope, since: number, limit: number): PlayCount[] {
		const filter = where(scope, since);
		return this.db
			.prepare(
				`SELECT p.guild_id AS id, COUNT(*) AS plays FROM plays p ${filter.sql}
				 GROUP BY p.guild_id
				 ORDER BY plays DESC, id
				 LIMIT ?`
			)
			.all(...filter.params, limit)
			.map((raw) => countRowSchema.parse(raw));
	}

	/**
	 * People by the tracks they asked for, most first. Autoplay is left out. People change
	 * names, so `name` is one of the ones they used in the period.
	 */
	topRequesters(scope: PlayScope, since: number, limit: number): RequesterCount[] {
		const filter = where(scope, since);
		return this.db
			.prepare(
				`SELECT p.requester_id AS id, MAX(p.requester_name) AS name, COUNT(*) AS plays
				 FROM plays p ${filter.sql} AND p.requester_id != ?
				 GROUP BY p.requester_id
				 ORDER BY plays DESC, id
				 LIMIT ?`
			)
			.all(...filter.params, AUTOPLAY_REQUESTER.id, limit)
			.map((raw) => requesterRowSchema.parse(raw));
	}

	/**
	 * Plays per UTC day, oldest first. Days without plays are missing. The day length is cast
	 * because bound numbers arrive as reals, which would not divide whole.
	 */
	playsPerDay(scope: PlayScope, since: number): DailyPlays[] {
		const filter = where(scope, since);
		return this.db
			.prepare(
				`SELECT p.played_at / CAST(? AS INTEGER) AS day, COUNT(*) AS plays
				 FROM plays p ${filter.sql}
				 GROUP BY day
				 ORDER BY day`
			)
			.all(DAY_MS, ...filter.params)
			.map((raw) => dailyRowSchema.parse(raw));
	}
}
