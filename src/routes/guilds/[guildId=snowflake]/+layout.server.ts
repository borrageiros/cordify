import { error, redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { AppError } from '#lib/server/errors.ts';
import { getFavorites, getPlaylists } from '#lib/server/library/library.ts';
import { requireGuildAccess } from '#lib/server/web/guild-access.ts';
import { libraryView, viewerOf } from '#lib/server/web/library-view.ts';
import { LIBRARY_DEPENDENCY } from '#lib/types/library.ts';

export const load: LayoutServerLoad = async ({ locals, params, depends }) => {
	depends(LIBRARY_DEPENDENCY);
	try {
		const { guild, session } = await requireGuildAccess(locals.session, params.guildId);
		return {
			guild: { id: guild.id, name: guild.name, iconUrl: guild.iconURL({ size: 128 }) },
			library: libraryView(getFavorites(), getPlaylists(), viewerOf(session, guild.id))
		};
	} catch (caught) {
		if (caught instanceof AppError && caught.code === 'NOT_SIGNED_IN') redirect(303, '/');
		error(404, 'Not found');
	}
};
