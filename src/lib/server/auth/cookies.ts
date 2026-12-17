import type { Cookies } from '@sveltejs/kit';
import { SESSION_TTL_MS } from './session-store.ts';

export const SESSION_COOKIE = 'session';
/** Holds the OAuth `state` between the redirect to Discord and the callback. */
export const OAUTH_STATE_COOKIE = 'oauth_state';
const OAUTH_STATE_TTL_SECONDS = 10 * 60;

const BASE = { path: '/', httpOnly: true, sameSite: 'lax' } as const;

export function setSessionCookie(cookies: Cookies, token: string): void {
	cookies.set(SESSION_COOKIE, token, { ...BASE, maxAge: SESSION_TTL_MS / 1000 });
}

/**
 * The session cookie inside a Discord Activity. The page runs in an iframe on discordsays.com
 * under discord.com, a third-party context where only `SameSite=None; Partitioned` cookies
 * are kept. Same name as the web one, so `hooks.server.ts` reads both alike.
 */
export function setActivitySessionCookie(cookies: Cookies, token: string): void {
	cookies.set(SESSION_COOKIE, token, {
		path: '/',
		httpOnly: true,
		sameSite: 'none',
		secure: true,
		partitioned: true,
		maxAge: SESSION_TTL_MS / 1000
	});
}

export function clearSessionCookie(cookies: Cookies): void {
	cookies.delete(SESSION_COOKIE, BASE);
}

export function setOAuthStateCookie(cookies: Cookies, state: string): void {
	cookies.set(OAUTH_STATE_COOKIE, state, { ...BASE, maxAge: OAUTH_STATE_TTL_SECONDS });
}

/** Reads and removes the OAuth state: each one is valid for a single callback. */
export function takeOAuthStateCookie(cookies: Cookies): string | undefined {
	const state = cookies.get(OAUTH_STATE_COOKIE);
	cookies.delete(OAUTH_STATE_COOKIE, BASE);
	return state;
}
