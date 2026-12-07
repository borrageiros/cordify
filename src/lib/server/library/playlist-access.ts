import { AppError } from '../errors.ts';
import type { Playlist, PlaylistOwner, PlaylistRepository } from './playlist-repository.ts';

/** Who is asking, and from which guild's pages. Guild membership is checked before. */
export interface LibraryViewer {
	readonly userId: string;
	readonly guildId: string;
}

/** The owners whose playlists a viewer sees: their own, then the guild's. */
export function visibleOwners(viewer: LibraryViewer): PlaylistOwner[] {
	return [
		{ scope: 'user', id: viewer.userId },
		{ scope: 'guild', id: viewer.guildId }
	];
}

/**
 * A playlist the viewer may see and change: their own, or one of the guild they are in.
 * Anyone in a guild can edit its playlists; personal ones only their owner.
 * @throws {AppError} `PLAYLIST_NOT_FOUND` for missing playlists and for other people's, alike,
 * so ids cannot be probed.
 */
export function requirePlaylist(
	playlists: PlaylistRepository,
	playlistId: string,
	viewer: LibraryViewer
): Playlist {
	const playlist = playlists.get(playlistId);
	const visible = visibleOwners(viewer).some(
		(owner) => playlist?.owner.scope === owner.scope && playlist.owner.id === owner.id
	);
	if (playlist === undefined || !visible) {
		throw new AppError('PLAYLIST_NOT_FOUND', 'playlist missing or not visible');
	}
	return playlist;
}
