import type { RequestHandler } from './$types';
import { logger } from '#lib/server/logger.ts';
import { getGuildEvents } from '#lib/server/realtime/events.ts';
import { sseResponse } from '#lib/server/realtime/sse.ts';
import { errorResponse } from '#lib/server/web/error-response.ts';
import { requireGuildAccess } from '#lib/server/web/guild-access.ts';

/** SSE stream of the guild's player: its state on connect and after every change. */
export const GET: RequestHandler = async ({ locals, params, request }) => {
	try {
		await requireGuildAccess(locals.session, params.guildId);
	} catch (error) {
		return errorResponse(error, logger, { guildId: params.guildId });
	}
	return sseResponse(request.signal, (send) => getGuildEvents().subscribe(params.guildId, send));
};
