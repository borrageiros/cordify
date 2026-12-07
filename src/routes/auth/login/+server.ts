import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAuth } from '#lib/server/auth/auth.ts';
import { callbackUrl } from '#lib/server/auth/callback-url.ts';
import { setOAuthStateCookie } from '#lib/server/auth/cookies.ts';
import { DISCORD_ORIGIN } from '#lib/server/auth/discord-oauth.ts';
import { createToken } from '#lib/server/auth/session-store.ts';

/** Starts the Discord login: remembers a random `state` and redirects to Discord. */
export const GET: RequestHandler = ({ url, cookies }) => {
	const state = createToken();
	setOAuthStateCookie(cookies, state);
	redirect(303, getAuth().loginUrl(callbackUrl(url.origin), state), { external: [DISCORD_ORIGIN] });
};
