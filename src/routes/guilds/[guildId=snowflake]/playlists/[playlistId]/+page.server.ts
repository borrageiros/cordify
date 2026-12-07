import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getTrackCatalog } from '#lib/server/catalog/catalog.ts';
import { AppError } from '#lib/server/errors.ts';
import { getPlaylists } from '#lib/server/library/library.ts';
import { requirePlaylist } from '#lib/server/library/playlist-access.ts';
import { viewerOf } from '#lib/server/web/library-view.ts';
import { LIBRARY_DEPENDENCY } from '#lib/types/library.ts';

export const load: PageServerLoad = async ({ locals, params, parent, depends }) => {
	// The layout checks access; waiting for it keeps this data behind the same check.
	await parent();
	depends(LIBRARY_DEPENDENCY);
	const playlists = getPlaylists();
	try {
		const { id, name, scope, trackCount } = requirePlaylist(
			playlists,
			params.playlistId,
			viewerOf(locals.session, params.guildId)
		);
		return {
			playlist: { id, name, scope, trackCount },
			tracks: getTrackCatalog().issueAll(playlists.tracksOf(id))
		};
	} catch (caught) {
		if (caught instanceof AppError && caught.code === 'PLAYLIST_NOT_FOUND') error(404, 'Not found');
		throw caught;
	}
};
