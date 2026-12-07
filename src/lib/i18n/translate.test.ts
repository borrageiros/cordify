import { describe, expect, it } from 'vitest';
import {
	DICTIONARIES,
	flattenDictionary,
	interpolate,
	placeholdersOf,
	translate
} from './translate.ts';
import { en } from './dictionaries/en.ts';
import { LOCALES } from './locales.ts';
import { ERROR_CODES } from '#lib/types/errors.ts';

const source = flattenDictionary(en);

describe.each(LOCALES)('dictionary "%s"', (locale) => {
	const messages = flattenDictionary(DICTIONARIES[locale]);

	it('has exactly the same keys as the source dictionary', () => {
		expect([...messages.keys()].sort()).toEqual([...source.keys()].sort());
	});

	it('uses the same placeholders as the source dictionary in every message', () => {
		for (const [key, message] of messages) {
			expect(placeholdersOf(message), key).toEqual(placeholdersOf(source.get(key) ?? ''));
		}
	});

	it('has no empty messages', () => {
		for (const [key, message] of messages) {
			expect(message.trim(), key).not.toBe('');
		}
	});
});

describe('translate', () => {
	it('has a message for every error code', () => {
		for (const code of ERROR_CODES) {
			expect(source.has(`errors.${code}`), code).toBe(true);
		}
	});

	it('returns the message for the given locale', () => {
		expect(translate('es', 'errors.INTERNAL')).toBe(DICTIONARIES.es.errors.INTERNAL);
	});
});

describe('interpolate', () => {
	it('replaces placeholders with their params', () => {
		expect(interpolate('Added {title} at {position}', { title: 'Song', position: 3 })).toBe(
			'Added Song at 3'
		);
	});

	it('keeps placeholders that have no param', () => {
		expect(interpolate('Hello {name}', {})).toBe('Hello {name}');
	});
});

describe('placeholdersOf', () => {
	it('lists placeholder names sorted', () => {
		expect(placeholdersOf('{b} and {a}')).toEqual(['a', 'b']);
	});
});
