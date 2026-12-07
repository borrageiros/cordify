/**
 * The web locale. Starts with the locale the server rendered (from `Accept-Language`) so
 * hydration matches, then `detect()` applies the saved preference or the browser languages.
 */
import { createContext } from 'svelte';
import type { MessageKey } from './dictionary.ts';
import { resolveLocale, type Locale } from './locales.ts';
import { translate, type MessageParams } from './translate.ts';

export const LOCALE_STORAGE_KEY = 'locale';

export class LocaleState {
	current: Locale = $state('en');

	constructor(initial: Locale) {
		this.current = initial;
	}

	/** Translates into the current locale. Reactive: re-runs when the locale changes. */
	readonly t = (key: MessageKey, params?: MessageParams): string =>
		translate(this.current, key, params);

	/** Applies the saved preference, or the first supported browser language. Browser only. */
	detect(): void {
		this.#apply(resolveLocale(localStorage.getItem(LOCALE_STORAGE_KEY), navigator.languages));
	}

	/** Changes the locale and remembers it. Browser only. */
	set(locale: Locale): void {
		localStorage.setItem(LOCALE_STORAGE_KEY, locale);
		this.#apply(locale);
	}

	#apply(locale: Locale): void {
		this.current = locale;
		document.documentElement.lang = locale;
	}
}

export const [getLocale, setLocale] = createContext<LocaleState>();
