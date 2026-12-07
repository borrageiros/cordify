import { describe, expect, it } from 'vitest';
import { parseAcceptLanguage } from './accept-language.ts';

describe('parseAcceptLanguage', () => {
	it('orders tags by quality', () => {
		expect(parseAcceptLanguage('en;q=0.5, es-ES, fr;q=0.8')).toEqual(['es-ES', 'fr', 'en']);
	});

	it('drops wildcards and tags with zero quality', () => {
		expect(parseAcceptLanguage('*, de;q=0, es')).toEqual(['es']);
	});

	it('returns nothing without a header', () => {
		expect(parseAcceptLanguage(null)).toEqual([]);
	});
});
