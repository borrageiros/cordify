import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAuth } from '#lib/server/auth/auth.ts';
import { callbackUrl } from '#lib/server/auth/callback-url.ts';
import { setSessionCookie, takeOAuthStateCookie } from '#lib/server/auth/cookies.ts';
import { logger } from '#lib/server/logger.ts';
import type { ErrorCode } from '#lib/types/errors.ts';

const LOGIN_FAILED: ErrorCode = 'LOGIN_FAILED';

/**
 * Discord redirects here after the consent screen. The `state` must match the cookie set by
 * `/auth/login`, which protects against login CSRF.
 */
export const GET: RequestHandler = async ({ url, cookies }) => {
	const expectedState = takeOAuthStateCookie(cookies);
	const code = url.searchParams.get('code');
	const state = url.searchParams.get('state');
	if (code === null || expectedState === undefined || state !== expectedState) {
		logger.warn('invalid oauth callback', {
			hasCode: code !== null,
			error: url.searchParams.get('error')
		});
		redirect(303, `/?error=${LOGIN_FAILED}`);
	}

	let sessionToken: string;
	try {
		sessionToken = await getAuth().completeLogin(code, callbackUrl(url.origin));
	} catch (error) {
		logger.error('oauth login failed', { error });
		redirect(303, `/?error=${LOGIN_FAILED}`);
	}
	setSessionCookie(cookies, sessionToken);
	redirect(303, '/');
};
