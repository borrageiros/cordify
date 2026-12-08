import type { Handle, HandleServerError, ServerInit } from '@sveltejs/kit/hooks';
import { getAuth } from '#lib/server/auth/auth.ts';
import { SESSION_COOKIE } from '#lib/server/auth/cookies.ts';
import { startApp } from '#lib/server/app.ts';
import { logger } from '#lib/server/logger.ts';
import { resolveTheme, THEME_COOKIE } from '#lib/theme/themes.ts';

/** Placeholder in `app.html` for the theme on `<html data-theme>`. */
const THEME_PLACEHOLDER = '%cordify.theme%';

export const init: ServerInit = () => startApp();

/**
 * Loads the session and the theme from their cookies into `locals`, and renders the page in
 * that theme, so it does not flash the default one before hydration.
 */
export const handle: Handle = ({ event, resolve }) => {
	const token = event.cookies.get(SESSION_COOKIE) ?? null;
	const session = token === null ? undefined : getAuth().getSession(token);
	event.locals.session = session ?? null;
	event.locals.sessionToken = session === undefined ? null : token;
	const theme = resolveTheme(event.cookies.get(THEME_COOKIE));
	event.locals.theme = theme;
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace(THEME_PLACEHOLDER, theme)
	});
};

export const handleError: HandleServerError = ({ kind, error, event }) => {
	if (kind !== 'unknown') return;
	logger.error('unhandled request error', {
		method: event.request.method,
		path: event.url.pathname,
		error
	});
};
