/**
 * Playlists and their tracks. A playlist belongs to a user (personal, usable in every server)
 * or to a guild (shared by its members). Who may see or change one is decided in
 * `playlist-access.ts`, not here.
 */
import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { transaction } from '../db/database.ts';
import type { TrackStore } from '../db/track-store.ts';
import { AppError } from '../errors.ts';
import type { Logger } from '../logger.ts';
import { readTracks } from './stored-tracks.ts';
import {
	MAX_PLAYLIST_TRACKS,
	MAX_PLAYLISTS,
	playlistScopeSchema,
	type PlaylistScope,
	type PlaylistSummary
} from '#lib/types/library.ts';
import type { Track } from '#lib/types/player.ts';

/** Who a playlist belongs to: a user id or a guild id, by scope. */
export interface PlaylistOwner {
	readonly scope: PlaylistScope;
	readonly id: string;
}

export interface Playlist extends PlaylistSummary {
	readonly owner: PlaylistOwner;
}

const playlistRowSchema = z.object({
	id: z.string(),
	owner_kind: playlistScopeSchema,
	owner_id: z.string(),
	name: z.string(),
	track_count: z.number().int()
});
const countRowSchema = z.object({ n: z.number().int() });

const toPlaylist = (raw: unknown): Playlist => {
	const row = playlistRowSchema.parse(raw);
	return {
		id: row.id,
		name: row.name,
		scope: row.owner_kind,
		trackCount: row.track_count,
		owner: { scope: row.owner_kind, id: row.owner_id }
	};
};

const SELECT_PLAYLIST = `
	SELECT p.id, p.owner_kind, p.owner_id, p.name,
		(SELECT COUNT(*) FROM playlist_tracks pt WHERE pt.playlist_id = p.id) AS track_count
	FROM playlists p`;

export class PlaylistRepository {
	constructor(
		private readonly db: DatabaseSync,
		private readonly tracks: TrackStore,
		private readonly log: Logger,
		private readonly createId: () => string = randomUUID
	) {}

	/**
	 * Creates an empty playlist and returns its id.
	 * @throws {AppError} `PLAYLIST_LIMIT` when the owner already has `MAX_PLAYLISTS`.
	 */
	create(owner: PlaylistOwner, name: string, createdBy: string, now: number): string {
		return transaction(this.db, () => {
			const count = countRowSchema.parse(
				this.db
					.prepare('SELECT COUNT(*) AS n FROM playlists WHERE owner_kind = ? AND owner_id = ?')
					.get(owner.scope, owner.id)
			).n;
			if (count >= MAX_PLAYLISTS) {
				throw new AppError('PLAYLIST_LIMIT', 'too many playlists', {
					params: { max: MAX_PLAYLISTS }
				});
			}
			const id = this.createId();
			this.db
				.prepare(
					`INSERT INTO playlists (id, owner_kind, owner_id, name, created_by, created_at, updated_at)
					 VALUES (?, ?, ?, ?, ?, ?, ?)`
				)
				.run(id, owner.scope, owner.id, name, createdBy, now, now);
			return id;
		});
	}

	/** Playlists of every owner together, for the admin statistics. */
	countAll(): number {
		return countRowSchema.parse(this.db.prepare('SELECT COUNT(*) AS n FROM playlists').get()).n;
	}

	get(id: string): Playlist | undefined {
		const row = this.db.prepare(`${SELECT_PLAYLIST} WHERE p.id = ?`).get(id);
		return row === undefined ? undefined : toPlaylist(row);
	}

	/** Every playlist of these owners, in the order given, most recently changed first within each. */
	listFor(owners: readonly PlaylistOwner[]): Playlist[] {
		const statement = this.db.prepare(
			`${SELECT_PLAYLIST} WHERE p.owner_kind = ? AND p.owner_id = ? ORDER BY p.updated_at DESC LIMIT ?`
		);
		return owners.flatMap((owner) =>
			statement.all(owner.scope, owner.id, MAX_PLAYLISTS).map(toPlaylist)
		);
	}

	rename(id: string, name: string, now: number): void {
		this.db
			.prepare('UPDATE playlists SET name = ?, updated_at = ? WHERE id = ?')
			.run(name, now, id);
	}

	delete(id: string): void {
		this.db.prepare('DELETE FROM playlists WHERE id = ?').run(id);
	}

	/**
	 * Appends tracks, skipping the ones already in the playlist.
	 * @throws {AppError} `PLAYLIST_FULL` if they do not all fit.
	 */
	addTracks(id: string, tracks: readonly Track[], addedBy: string, now: number): void {
		transaction(this.db, () => {
			const insert = this.db.prepare(
				`INSERT INTO playlist_tracks (playlist_id, track_id, added_by, added_at) VALUES (?, ?, ?, ?)
				 ON CONFLICT (playlist_id, track_id) DO NOTHING`
			);
			for (const track of tracks) insert.run(id, this.tracks.save(track), addedBy, now);

			const count = this.get(id)?.trackCount ?? 0;
			if (count > MAX_PLAYLIST_TRACKS) {
				throw new AppError('PLAYLIST_FULL', 'playlist is full', {
					params: { max: MAX_PLAYLIST_TRACKS }
				});
			}
			this.#touch(id, now);
		});
	}

	removeTrack(id: string, track: Track, now: number): void {
		const trackId = this.tracks.idOf(track);
		if (trackId === undefined) return;
		transaction(this.db, () => {
			this.db
				.prepare('DELETE FROM playlist_tracks WHERE playlist_id = ? AND track_id = ?')
				.run(id, trackId);
			this.#touch(id, now);
		});
	}

	/** The playlist's tracks, in the order they were added. */
	tracksOf(id: string): Track[] {
		const rows = this.db
			.prepare(
				`SELECT t.data FROM playlist_tracks pt JOIN tracks t ON t.id = pt.track_id
				 WHERE pt.playlist_id = ? ORDER BY pt.id LIMIT ?`
			)
			.all(id, MAX_PLAYLIST_TRACKS);
		return readTracks(rows, this.log, 'playlist');
	}

	#touch(id: string, now: number): void {
		this.db.prepare('UPDATE playlists SET updated_at = ? WHERE id = ?').run(now, id);
	}
}
