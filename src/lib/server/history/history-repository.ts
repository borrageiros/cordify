/** Play history per guild: every track that started playing, with who asked for it and when. */
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { transaction } from '../db/database.ts';
import { parseStoredTrack, type TrackStore } from '../db/track-store.ts';
import type { Logger } from '../logger.ts';
import type { QueueEntry, Track } from '#lib/types/player.ts';

/** A track in a history list, with how often and how recently the guild played it. */
export interface PlayedTrack {
	readonly track: Track;
	readonly playCount: number;
	/** Epoch milliseconds. */
	readonly lastPlayedAt: number;
}

const playedRowSchema = z.object({
	data: z.string(),
	play_count: z.number().int(),
	last_played_at: z.number().int()
});

export class HistoryRepository {
	constructor(
		private readonly db: DatabaseSync,
		private readonly tracks: TrackStore,
		private readonly log: Logger
	) {}

	/** Records that `entry` started playing in a guild at `playedAt`. */
	record(guildId: string, entry: QueueEntry, playedAt: number): void {
		transaction(this.db, () => {
			const trackId = this.tracks.save(entry.track);
			this.db
				.prepare(
					`INSERT INTO plays (guild_id, track_id, requester_id, requester_name, played_at)
					 VALUES (?, ?, ?, ?, ?)`
				)
				.run(guildId, trackId, entry.requester.id, entry.requester.displayName, playedAt);
		});
	}

	/** The guild's most recently played tracks, each once, newest first. */
	recent(guildId: string, limit: number): PlayedTrack[] {
		return this.#played(
			`SELECT t.data, COUNT(*) AS play_count, MAX(p.played_at) AS last_played_at
			 FROM plays p JOIN tracks t ON t.id = p.track_id
			 WHERE p.guild_id = ?
			 GROUP BY p.track_id
			 ORDER BY last_played_at DESC
			 LIMIT ?`,
			guildId,
			limit
		);
	}

	/** The guild's most played tracks since `since` (epoch ms), most played first. */
	mostPlayed(guildId: string, since: number, limit: number): PlayedTrack[] {
		return this.#played(
			`SELECT t.data, COUNT(*) AS play_count, MAX(p.played_at) AS last_played_at
			 FROM plays p JOIN tracks t ON t.id = p.track_id
			 WHERE p.guild_id = ? AND p.played_at >= ?
			 GROUP BY p.track_id
			 ORDER BY play_count DESC, last_played_at DESC
			 LIMIT ?`,
			guildId,
			since,
			limit
		);
	}

	/** Deletes plays before `before` (epoch ms), then tracks nothing refers to. Returns plays deleted. */
	prune(before: number): number {
		return transaction(this.db, () => {
			const result = this.db.prepare('DELETE FROM plays WHERE played_at < ?').run(before);
			this.tracks.deleteUnused();
			return Number(result.changes);
		});
	}

	#played(sql: string, ...params: (string | number)[]): PlayedTrack[] {
		const played: PlayedTrack[] = [];
		for (const raw of this.db.prepare(sql).all(...params)) {
			const row = playedRowSchema.parse(raw);
			const track = parseStoredTrack(row.data);
			if (track === undefined) {
				this.log.warn('skipped unreadable track in history');
				continue;
			}
			played.push({ track, playCount: row.play_count, lastPlayedAt: row.last_played_at });
		}
		return played;
	}
}
