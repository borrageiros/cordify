import { z } from 'zod';

export const LOCALES = ['en', 'es'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export const localeSchema = z.enum(LOCALES);

/** Each locale's name in its own language, for the language picker. Not translated on purpose. */
export const LOCALE_NAMES: Readonly<Record<Locale, string>> = {
	en: 'English',
	es: 'Español'
};

/** Maps a BCP 47 tag (`es-ES`, `en-US`, `es`) to a supported locale by its language part. */
export function matchLocale(tag: string): Locale | undefined {
	const language = tag.split('-')[0]?.toLowerCase();
	const result = localeSchema.safeParse(language);
	return result.success ? result.data : undefined;
}

/**
 * Picks the web locale: the saved preference if valid, then the first supported
 * browser language, then the default.
 * @param saved raw value read from `localStorage`, not trusted.
 * @param preferred browser languages, most preferred first (`navigator.languages`).
 */
export function resolveLocale(saved: unknown, preferred: readonly string[]): Locale {
	const savedLocale = localeSchema.safeParse(saved);
	if (savedLocale.success) return savedLocale.data;

	for (const tag of preferred) {
		const match = matchLocale(tag);
		if (match !== undefined) return match;
	}
	return DEFAULT_LOCALE;
}
