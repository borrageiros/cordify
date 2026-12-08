/** Each user's favorite tracks, usable in every server. */
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { transaction } from '../db/database.ts';
import type { TrackStore } from '../db/track-store.ts';
import { AppError } from '../errors.ts';
import type { Logger } from '../logger.ts';
import { readTracks } from './stored-tracks.ts';
import { MAX_FAVORITES } from '#lib/types/library.ts';
import type { Track } from '#lib/types/player.ts';
import { trackKey } from '#lib/utils/track-key.ts';

const countRowSchema = z.object({ n: z.number().int() });
const keyRowSchema = z.object({ source_name: z.string(), identifier: z.string() });

export class FavoritesRepository {
	constructor(
		private readonly db: DatabaseSync,
		private readonly tracks: TrackStore,
		private readonly log: Logger
	) {}

	/**
	 * Adds a favorite. Adding one already there only moves it to the top.
	 * @throws {AppError} `FAVORITES_FULL` past `MAX_FAVORITES`.
	 */
	add(userId: string, track: Track, now: number): void {
		transaction(this.db, () => {
			const trackId = this.tracks.save(track);
			const exists = this.#has(userId, trackId);
			if (!exists && this.count(userId) >= MAX_FAVORITES) {
				throw new AppError('FAVORITES_FULL', 'too many favorites', {
					params: { max: MAX_FAVORITES }
				});
			}
			this.db
				.prepare(
					`INSERT INTO favorites (user_id, track_id, added_at) VALUES (?, ?, ?)
					 ON CONFLICT (user_id, track_id) DO UPDATE SET added_at = excluded.added_at`
				)
				.run(userId, trackId, now);
		});
	}

	/** Removes a favorite, if it was one. */
	remove(userId: string, track: Track): void {
		const trackId = this.tracks.idOf(track);
		if (trackId === undefined) return;
		this.db
			.prepare('DELETE FROM favorites WHERE user_id = ? AND track_id = ?')
			.run(userId, trackId);
	}

	/** The user's favorites, most recently added first. */
	list(userId: string): Track[] {
		const rows = this.db
			.prepare(
				`SELECT t.data FROM favorites f JOIN tracks t ON t.id = f.track_id
				 WHERE f.user_id = ? ORDER BY f.added_at DESC LIMIT ?`
			)
			.all(userId, MAX_FAVORITES);
		return readTracks(rows, this.log, 'favorites');
	}

	/** `trackKey` of every favorite of the user. */
	keys(userId: string): string[] {
		return this.db
			.prepare(
				`SELECT t.source_name, t.identifier FROM favorites f JOIN tracks t ON t.id = f.track_id
				 WHERE f.user_id = ? LIMIT ?`
			)
			.all(userId, MAX_FAVORITES)
			.map((row) => {
				const parsed = keyRowSchema.parse(row);
				return trackKey({ sourceName: parsed.source_name, identifier: parsed.identifier });
			});
	}

	count(userId: string): number {
		const row = this.db
			.prepare('SELECT COUNT(*) AS n FROM favorites WHERE user_id = ?')
			.get(userId);
		return countRowSchema.parse(row).n;
	}

	/** Favorites of every user together, for the admin statistics. */
	countAll(): number {
		return countRowSchema.parse(this.db.prepare('SELECT COUNT(*) AS n FROM favorites').get()).n;
	}

	#has(userId: string, trackId: number): boolean {
		return (
			this.db
				.prepare('SELECT 1 FROM favorites WHERE user_id = ? AND track_id = ?')
				.get(userId, trackId) !== undefined
		);
	}
}
