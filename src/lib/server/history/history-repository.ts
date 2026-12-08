/** Play history per guild: every track that started playing, with who asked for it and when. */
import type { DatabaseSync } from 'node:sqlite';
import { transaction } from '../db/database.ts';
import type { TrackStore } from '../db/track-store.ts';
import type { Logger } from '../logger.ts';
import { PLAYED_TRACKS, readPlayedTracks, type PlayedTrack } from './played-tracks.ts';
import type { QueueEntry } from '#lib/types/player.ts';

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
		return readPlayedTracks(
			this.db,
			this.log,
			`${PLAYED_TRACKS} WHERE p.guild_id = ?
			 GROUP BY p.track_id
			 ORDER BY last_played_at DESC
			 LIMIT ?`,
			[guildId, limit]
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
}
