import type { RequestHandler } from './$types';
import { requireVoiceAccess } from '#lib/server/access/voice-access.ts';
import { getBot } from '#lib/server/bot/bots.ts';
import { getTrackCatalog } from '#lib/server/catalog/catalog.ts';
import { AppError } from '#lib/server/errors.ts';
import { logger } from '#lib/server/logger.ts';
import { runPlayerAction } from '#lib/server/player/player-actions.ts';
import { errorResponse } from '#lib/server/web/error-response.ts';
import { requireGuildAccess } from '#lib/server/web/guild-access.ts';
import { playerActionSchema, type PlayerAction } from '#lib/types/player-actions.ts';

async function parseAction(request: Request): Promise<PlayerAction> {
	const body: unknown = await request.json().catch(() => null);
	const action = playerActionSchema.safeParse(body);
	if (!action.success) throw new AppError('INVALID_REQUEST', 'invalid player action');
	return action.data;
}

/**
 * Runs a player action from the web, with the same access rules as Discord commands.
 * Responds 204, or `{ code, params }` with an error status. The new state arrives through SSE.
 */
export const POST: RequestHandler = async ({ locals, params, request }) => {
	try {
		const { session, voice } = await requireGuildAccess(locals.session, params.guildId);
		const action = await parseAction(request);
		const players = getBot().players;
		const voiceChannelId = requireVoiceAccess(
			voice,
			session.user.id,
			players.find(params.guildId)?.voiceChannelId ?? null
		);
		await runPlayerAction(players, getTrackCatalog(), action, {
			guildId: params.guildId,
			voiceChannelId,
			requester: { id: session.user.id, displayName: session.user.displayName }
		});
		return new Response(null, { status: 204 });
	} catch (error) {
		return errorResponse(error, logger, { guildId: params.guildId });
	}
};
