import { describe, expect, it } from 'vitest';
import { DEFAULT_THEME, resolveTheme } from './themes.ts';

describe('resolveTheme', () => {
	it('keeps a valid saved theme', () => {
		expect(resolveTheme('lilac')).toBe('lilac');
	});

	it('falls back to the default theme when nothing is saved', () => {
		expect(resolveTheme(undefined)).toBe(DEFAULT_THEME);
	});

	it('ignores an invalid saved value', () => {
		expect(resolveTheme('neon')).toBe(DEFAULT_THEME);
		expect(resolveTheme(42)).toBe(DEFAULT_THEME);
	});
});
