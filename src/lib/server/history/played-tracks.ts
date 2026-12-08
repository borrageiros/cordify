/** Reading lists of played tracks, shared by the history and its statistics. */
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { parseStoredTrack } from '../db/track-store.ts';
import type { Logger } from '../logger.ts';
import type { Track } from '#lib/types/player.ts';

/** A track in a history list, with how often and how recently it was played. */
export interface PlayedTrack {
	readonly track: Track;
	readonly playCount: number;
	/** Epoch milliseconds. */
	readonly lastPlayedAt: number;
}

/**
 * Tracks with their play count and last play, from `plays p`. Each query adds its filter,
 * grouping and order.
 */
export const PLAYED_TRACKS = `SELECT t.data, COUNT(*) AS play_count, MAX(p.played_at) AS last_played_at
	FROM plays p JOIN tracks t ON t.id = p.track_id`;

const playedRowSchema = z.object({
	data: z.string(),
	play_count: z.number().int(),
	last_played_at: z.number().int()
});

/** Runs a `PLAYED_TRACKS` query. Rows whose track can no longer be read are skipped and logged. */
export function readPlayedTracks(
	db: DatabaseSync,
	log: Logger,
	sql: string,
	params: readonly (string | number)[]
): PlayedTrack[] {
	const played: PlayedTrack[] = [];
	for (const raw of db.prepare(sql).all(...params)) {
		const row = playedRowSchema.parse(raw);
		const track = parseStoredTrack(row.data);
		if (track === undefined) {
			log.warn('skipped unreadable track in history');
			continue;
		}
		played.push({ track, playCount: row.play_count, lastPlayedAt: row.last_played_at });
	}
	return played;
}
