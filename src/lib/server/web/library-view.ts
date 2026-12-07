import type { Session } from '../auth/session-store.ts';
import { AppError } from '../errors.ts';
import type { FavoritesRepository } from '../library/favorites-repository.ts';
import { visibleOwners, type LibraryViewer } from '../library/playlist-access.ts';
import type { PlaylistRepository } from '../library/playlist-repository.ts';
import type { LibraryView, PlaylistSummary } from '#lib/types/library.ts';

/**
 * The viewer of a guild's pages, from the session. Guild access must be checked before.
 * @throws {AppError} `NOT_SIGNED_IN` without a session.
 */
export function viewerOf(session: Session | null, guildId: string): LibraryViewer {
	if (session === null) throw new AppError('NOT_SIGNED_IN', 'no session');
	return { userId: session.user.id, guildId };
}

/** What every page of a guild shows of the viewer's library: favorites and visible playlists. */
export function libraryView(
	favorites: FavoritesRepository,
	playlists: PlaylistRepository,
	viewer: LibraryViewer
): LibraryView {
	return {
		likedKeys: favorites.keys(viewer.userId),
		favoritesCount: favorites.count(viewer.userId),
		playlists: playlists
			.listFor(visibleOwners(viewer))
			.map(({ id, name, scope, trackCount }): PlaylistSummary => ({ id, name, scope, trackCount }))
	};
}
