import { describe, expect, it } from 'vitest';
import { matchLocale, resolveLocale } from './locales.ts';

describe('matchLocale', () => {
	it('matches by language, ignoring region and case', () => {
		expect(matchLocale('es-ES')).toBe('es');
		expect(matchLocale('EN-us')).toBe('en');
		expect(matchLocale('es')).toBe('es');
	});

	it('returns undefined for unsupported languages', () => {
		expect(matchLocale('fr-FR')).toBeUndefined();
	});
});

describe('resolveLocale', () => {
	it('prefers a valid saved locale over the browser languages', () => {
		expect(resolveLocale('es', ['en-US'])).toBe('es');
	});

	it('ignores an invalid saved value', () => {
		expect(resolveLocale('xx', ['es-ES'])).toBe('es');
		expect(resolveLocale(42, ['es-ES'])).toBe('es');
	});

	it('uses the first supported browser language', () => {
		expect(resolveLocale(null, ['fr-FR', 'es-MX', 'en-US'])).toBe('es');
	});

	it('falls back to the default locale', () => {
		expect(resolveLocale(undefined, ['fr-FR'])).toBe('en');
	});
});
