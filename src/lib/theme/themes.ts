/**
 * The web color themes. Their colors live in `src/routes/layout.css`, under `[data-theme]`;
 * this module only names them. The choice is kept in a cookie, not in `localStorage`, so the
 * server can render the page in it and there is no flash of the default theme.
 */
import { z } from 'zod';

export const THEMES = [
	'black',
	'discord',
	'light',
	'lilac',
	'ocean',
	'amber',
	'rose',
	'sepia'
] as const;

export type Theme = (typeof THEMES)[number];

export const DEFAULT_THEME: Theme = 'black';

export const themeSchema = z.enum(THEMES);

/** Cookie that holds the chosen theme. Read by the server, written by the browser. */
export const THEME_COOKIE = 'theme';

/** How long the browser keeps the choice: a year, renewed on every change. */
export const THEME_COOKIE_MAX_AGE_SECONDS = 365 * 24 * 60 * 60;

/**
 * Reads a saved theme, falling back to the default.
 * @param saved raw cookie value, not trusted.
 */
export function resolveTheme(saved: unknown): Theme {
	const result = themeSchema.safeParse(saved);
	return result.success ? result.data : DEFAULT_THEME;
}
