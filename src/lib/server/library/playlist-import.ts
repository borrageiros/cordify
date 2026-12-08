/**
 * Imports a playlist from a link (YouTube, or Spotify on nodes that support it) into a new
 * personal or server playlist. The music servers resolve the link, as `/play` does with
 * playlist links, so the tracks are ones the server found itself.
 */
import { AppError } from '../errors.ts';
import type { SearchResult } from '../player/audio-provider.ts';
import type { LibraryViewer } from './playlist-access.ts';
import type { PlaylistRepository } from './playlist-repository.ts';
import {
	MAX_PLAYLIST_NAME_LENGTH,
	MAX_PLAYLIST_TRACKS,
	type PlaylistScope
} from '#lib/types/library.ts';

export interface ImportRequest {
	readonly url: string;
	readonly scope: PlaylistScope;
	readonly viewer: LibraryViewer;
	readonly now: number;
}

/**
 * Creates the playlist and returns its id. A playlist longer than `MAX_PLAYLIST_TRACKS` keeps
 * its first songs.
 * @param search the music search, which throws `NO_RESULTS` when the link finds nothing.
 * @throws {AppError} `NOT_A_PLAYLIST` for a link to a single song, plus the errors of `search`
 * and `PlaylistRepository.create`.
 */
export async function importPlaylist(
	playlists: PlaylistRepository,
	search: (query: string) => Promise<SearchResult>,
	request: ImportRequest
): Promise<{ readonly playlistId: string }> {
	const result = await search(request.url);
	if (result.playlistName === null) throw new AppError('NOT_A_PLAYLIST', 'link is not a playlist');

	const { viewer, scope, now } = request;
	const name = result.playlistName.trim().slice(0, MAX_PLAYLIST_NAME_LENGTH) || request.url;
	const ownerId = scope === 'user' ? viewer.userId : viewer.guildId;
	const playlistId = playlists.create({ scope, id: ownerId }, name, viewer.userId, now);
	const tracks = result.tracks.slice(0, MAX_PLAYLIST_TRACKS);
	if (tracks.length > 0) playlists.addTracks(playlistId, tracks, viewer.userId, now);
	return { playlistId };
}
