/**
 * Runs library changes from the web. Tracks arrive as references the server can trust
 * (catalog ids, queue entry ids) and are resolved here; playlist access goes through
 * `requirePlaylist`.
 */
import { AppError } from '../errors.ts';
import type { TrackResolver } from '../player/player-actions.ts';
import type { FavoritesRepository } from './favorites-repository.ts';
import { requirePlaylist, type LibraryViewer } from './playlist-access.ts';
import type { PlaylistRepository } from './playlist-repository.ts';
import type { LibraryAction, TrackRef } from '#lib/types/library.ts';
import type { PlayerSnapshot, Track } from '#lib/types/player.ts';

export interface LibraryDeps {
	readonly favorites: FavoritesRepository;
	readonly playlists: PlaylistRepository;
	readonly catalog: TrackResolver;
	/** The guild's player state, to resolve queue entry ids. */
	readonly queueOf: (guildId: string) => PlayerSnapshot | undefined;
}

/** What an action returns: the id of a created playlist, or nothing. */
export type LibraryActionResult = { readonly playlistId: string } | null;

/**
 * The track behind a reference.
 * @throws {AppError} `TRACK_EXPIRED` for an unknown catalog id, `QUEUE_ENTRY_NOT_FOUND` for an
 * entry no longer in the guild's queue.
 */
export function resolveTrackRef(deps: LibraryDeps, guildId: string, ref: TrackRef): Track {
	if ('catalogId' in ref) {
		const [track] = deps.catalog.resolve([ref.catalogId]);
		if (track !== undefined) return track;
	} else {
		const snapshot = deps.queueOf(guildId);
		const entries = [snapshot?.current, ...(snapshot?.upcoming ?? [])];
		const entry = entries.find((candidate) => candidate?.entryId === ref.entryId);
		if (entry !== undefined && entry !== null) return entry.track;
	}
	throw new AppError('QUEUE_ENTRY_NOT_FOUND', 'track reference not found');
}

/**
 * Applies a validated library action for `viewer`. Personal playlists and favorites belong to
 * the viewer; server playlists to the guild whose pages they are on.
 * @throws {AppError} the errors of `resolveTrackRef`, `requirePlaylist` and the repositories.
 */
export function runLibraryAction(
	deps: LibraryDeps,
	action: LibraryAction,
	viewer: LibraryViewer,
	now: number
): LibraryActionResult {
	const resolveOne = (ref: TrackRef): Track => resolveTrackRef(deps, viewer.guildId, ref);
	const resolve = (refs: readonly TrackRef[]): Track[] => refs.map(resolveOne);

	switch (action.type) {
		case 'like':
			deps.favorites.add(viewer.userId, resolveOne(action.track), now);
			return null;
		case 'unlike':
			deps.favorites.remove(viewer.userId, resolveOne(action.track));
			return null;
		case 'createPlaylist': {
			const tracks = resolve(action.tracks);
			const ownerId = action.scope === 'user' ? viewer.userId : viewer.guildId;
			const id = deps.playlists.create(
				{ scope: action.scope, id: ownerId },
				action.name,
				viewer.userId,
				now
			);
			if (tracks.length > 0) deps.playlists.addTracks(id, tracks, viewer.userId, now);
			return { playlistId: id };
		}
		case 'renamePlaylist':
			requirePlaylist(deps.playlists, action.playlistId, viewer);
			deps.playlists.rename(action.playlistId, action.name, now);
			return null;
		case 'deletePlaylist':
			requirePlaylist(deps.playlists, action.playlistId, viewer);
			deps.playlists.delete(action.playlistId);
			return null;
		case 'addToPlaylist':
			requirePlaylist(deps.playlists, action.playlistId, viewer);
			deps.playlists.addTracks(action.playlistId, resolve(action.tracks), viewer.userId, now);
			return null;
		case 'removeFromPlaylist':
			requirePlaylist(deps.playlists, action.playlistId, viewer);
			deps.playlists.removeTrack(action.playlistId, resolveOne(action.track), now);
			return null;
	}
}
