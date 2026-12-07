import type { PageServerLoad } from './$types';
import { getBot } from '#lib/server/bot/bots.ts';
import { voiceChannelNameOf } from '#lib/server/discord/voice-view.ts';
import { findVoicePresence } from '#lib/server/web/voice-presence.ts';
import { ERROR_CODES } from '#lib/types/errors.ts';
import { z } from 'zod';

const errorParamSchema = z.enum(ERROR_CODES);

export const load: PageServerLoad = async ({ url, locals, parent }) => {
	const error = errorParamSchema.safeParse(url.searchParams.get('error'));
	const { guilds } = await parent();
	const userId = locals.session?.user.id;
	return {
		errorCode: error.success ? error.data : null,
		/** Where the user is connected now, to jump straight to that server. */
		voicePresence:
			guilds === null || userId === undefined
				? null
				: findVoicePresence(guilds, (guildId) =>
						voiceChannelNameOf(getBot().client, guildId, userId)
					)
	};
};
