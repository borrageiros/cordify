import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAuth } from '#lib/server/auth/auth.ts';
import { clearSessionCookie } from '#lib/server/auth/cookies.ts';

/** Ends the session. POST only, so a link elsewhere cannot sign the user out. */
export const POST: RequestHandler = ({ locals, cookies }) => {
	if (locals.sessionToken !== null) getAuth().logout(locals.sessionToken);
	clearSessionCookie(cookies);
	redirect(303, '/');
};
