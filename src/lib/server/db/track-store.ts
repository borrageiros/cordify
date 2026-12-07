/**
 * Tracks saved once and referenced by id from history, favorites and playlists, so the same
 * song played many times is stored once. Its data is refreshed on every save.
 */
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { trackSchema, type Track } from '#lib/types/player.ts';

const idRowSchema = z.object({ id: z.number().int() });

/**
 * Reads a track saved as JSON. Returns `undefined` for data that no longer matches the
 * schema, so one bad row cannot break a whole list.
 */
export function parseStoredTrack(data: string): Track | undefined {
	let json: unknown;
	try {
		json = JSON.parse(data);
	} catch {
		// Only possible if the file was edited by hand. Callers log the rows they skip.
		return undefined;
	}
	const result = trackSchema.safeParse(json);
	return result.success ? result.data : undefined;
}

export class TrackStore {
	constructor(private readonly db: DatabaseSync) {}

	/** Saves a track, or refreshes it if already saved, and returns its id. */
	save(track: Track): number {
		const row = this.db
			.prepare(
				`INSERT INTO tracks (source_name, identifier, data) VALUES (?, ?, ?)
				 ON CONFLICT (source_name, identifier) DO UPDATE SET data = excluded.data
				 RETURNING id`
			)
			.get(track.sourceName, track.identifier, JSON.stringify(track));
		return idRowSchema.parse(row).id;
	}

	/** The id of a saved track, or `undefined` if it was never saved. */
	idOf(track: Pick<Track, 'sourceName' | 'identifier'>): number | undefined {
		const row = this.db
			.prepare('SELECT id FROM tracks WHERE source_name = ? AND identifier = ?')
			.get(track.sourceName, track.identifier);
		return row === undefined ? undefined : idRowSchema.parse(row).id;
	}

	/**
	 * Deletes tracks nothing refers to anymore. Returns how many were deleted. Every table that
	 * references tracks must be listed here.
	 */
	deleteUnused(): number {
		const result = this.db
			.prepare(
				`DELETE FROM tracks WHERE id NOT IN (
					SELECT track_id FROM plays
					UNION SELECT track_id FROM favorites
					UNION SELECT track_id FROM playlist_tracks
				)`
			)
			.run();
		return Number(result.changes);
	}
}
