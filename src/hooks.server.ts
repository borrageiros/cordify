import type { Handle, HandleServerError, ServerInit } from '@sveltejs/kit/hooks';
import { getAuth } from '#lib/server/auth/auth.ts';
import { SESSION_COOKIE } from '#lib/server/auth/cookies.ts';
import { startApp } from '#lib/server/app.ts';
import { logger } from '#lib/server/logger.ts';

export const init: ServerInit = () => startApp();

/** Loads the session from its cookie into `locals`. */
export const handle: Handle = ({ event, resolve }) => {
	const token = event.cookies.get(SESSION_COOKIE) ?? null;
	const session = token === null ? undefined : getAuth().getSession(token);
	event.locals.session = session ?? null;
	event.locals.sessionToken = session === undefined ? null : token;
	return resolve(event);
};

export const handleError: HandleServerError = ({ kind, error, event }) => {
	if (kind !== 'unknown') return;
	logger.error('unhandled request error', {
		method: event.request.method,
		path: event.url.pathname,
		error
	});
};
