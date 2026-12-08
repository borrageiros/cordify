import { DISCORD_CLIENT_ID } from '$app/env/private';
import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { DISCORD_ORIGIN } from '#lib/server/auth/discord-oauth.ts';
import { botInviteUrl } from '#lib/server/discord/invite-url.ts';

/** Sends the user to Discord to add the bot to one of their servers. */
export const GET: RequestHandler = () => {
	redirect(303, botInviteUrl(DISCORD_CLIENT_ID), { external: [DISCORD_ORIGIN] });
};
