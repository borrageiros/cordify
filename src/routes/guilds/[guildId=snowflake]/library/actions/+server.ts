import type { RequestHandler } from './$types';
import { getBot } from '#lib/server/bot/bots.ts';
import { getTrackCatalog } from '#lib/server/catalog/catalog.ts';
import { AppError } from '#lib/server/errors.ts';
import { runLibraryAction } from '#lib/server/library/library-actions.ts';
import { getFavorites, getPlaylists } from '#lib/server/library/library.ts';
import { importPlaylist } from '#lib/server/library/playlist-import.ts';
import { logger } from '#lib/server/logger.ts';
import { errorResponse } from '#lib/server/web/error-response.ts';
import { requireGuildAccess } from '#lib/server/web/guild-access.ts';
import { viewerOf } from '#lib/server/web/library-view.ts';
import { libraryActionSchema, type LibraryAction } from '#lib/types/library.ts';

async function parseAction(request: Request): Promise<LibraryAction> {
	const body: unknown = await request.json().catch(() => null);
	const action = libraryActionSchema.safeParse(body);
	if (!action.success) throw new AppError('INVALID_REQUEST', 'invalid library action');
	return action.data;
}

/**
 * Changes the signed-in user's library from a guild's pages: favorites, personal playlists
 * and the guild's playlists. Responds with the action's result as JSON (`null` for most), or
 * `{ code, params }` with an error status.
 */
export const POST: RequestHandler = async ({ locals, params, request }) => {
	try {
		const { session } = await requireGuildAccess(locals.session, params.guildId);
		const action = await parseAction(request);
		const viewer = viewerOf(session, params.guildId);
		if (action.type === 'importPlaylist') {
			const imported = await importPlaylist(
				getPlaylists(),
				(query) => getBot().players.search(params.guildId, query),
				{ url: action.url, scope: action.scope, viewer, now: Date.now() }
			);
			return Response.json(imported);
		}
		const result = runLibraryAction(
			{
				favorites: getFavorites(),
				playlists: getPlaylists(),
				catalog: getTrackCatalog(),
				queueOf: (guildId) => getBot().players.find(guildId)?.snapshot()
			},
			action,
			viewer,
			Date.now()
		);
		return Response.json(result);
	} catch (error) {
		return errorResponse(error, logger, { guildId: params.guildId });
	}
};
