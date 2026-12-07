import type { PageServerLoad } from './$types';
import { getTrackCatalog } from '#lib/server/catalog/catalog.ts';
import { getFavorites } from '#lib/server/library/library.ts';
import { viewerOf } from '#lib/server/web/library-view.ts';

export const load: PageServerLoad = async ({ locals, params, parent }) => {
	// The layout checks access; waiting for it keeps this data behind the same check.
	await parent();
	const viewer = viewerOf(locals.session, params.guildId);
	return { tracks: getTrackCatalog().issueAll(getFavorites().list(viewer.userId)) };
};
