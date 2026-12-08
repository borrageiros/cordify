/**
 * The web color theme. Starts with the theme the server rendered (from the cookie), so it
 * already matches `<html data-theme>`; `set()` changes it without a reload.
 */
import { createContext } from 'svelte';
import { DEFAULT_THEME, THEME_COOKIE, THEME_COOKIE_MAX_AGE_SECONDS, type Theme } from './themes.ts';

export class ThemeState {
	current: Theme = $state(DEFAULT_THEME);

	constructor(initial: Theme) {
		this.current = initial;
	}

	/** Changes the theme and remembers it in a cookie. Browser only. */
	set(theme: Theme): void {
		this.current = theme;
		document.documentElement.dataset.theme = theme;
		document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${String(THEME_COOKIE_MAX_AGE_SECONDS)}; samesite=lax`;
	}
}

export const [getTheme, setTheme] = createContext<ThemeState>();
