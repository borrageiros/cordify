import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { isActivityLaunch } from '#lib/activity/launch-params.ts';
import { getBot } from '#lib/server/bot/bots.ts';
import { voiceChannelNameOf } from '#lib/server/discord/voice-view.ts';
import { homeGuilds } from '#lib/server/web/home-guilds.ts';
import { findVoicePresence } from '#lib/server/web/voice-presence.ts';
import { ERROR_CODES } from '#lib/types/errors.ts';
import { z } from 'zod';

const errorParamSchema = z.enum(ERROR_CODES);

export const load: PageServerLoad = async ({ url, locals, parent }) => {
	// The SDK reads its parameters from the URL, so they go along to the Activity's page.
	if (isActivityLaunch(url)) redirect(307, `/activity${url.search}`);
	// An Activity session reaches a single server, so it has no list to pick from.
	const activityGuildId = locals.session?.activityGuildId ?? null;
	if (activityGuildId !== null) redirect(303, `/guilds/${activityGuildId}`);
	const error = errorParamSchema.safeParse(url.searchParams.get('error'));
	const { guilds } = await parent();
	const userId = locals.session?.user.id;
	const bot = getBot();
	const servers =
		guilds === null ? null : homeGuilds(guilds, (id) => bot.players.find(id)?.snapshot());
	return {
		errorCode: error.success ? error.data : null,
		/** The shared servers with what is playing in each, those with music first. */
		servers,
		/** Where the user is connected now, to jump straight to that server. */
		voicePresence:
			servers === null || userId === undefined
				? null
				: findVoicePresence(servers, (guildId) => voiceChannelNameOf(bot.client, guildId, userId))
	};
};
