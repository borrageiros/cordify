import { describe, expect, it } from 'vitest';
import { activeLyricsLine } from './active-lyrics-line.ts';

const lines = [
	{ timeMs: 1_000, text: 'one' },
	{ timeMs: 5_000, text: 'two' },
	{ timeMs: 9_000, text: 'three' }
];

describe('activeLyricsLine', () => {
	it('is -1 before the first line', () => {
		expect(activeLyricsLine(lines, 500)).toBe(-1);
		expect(activeLyricsLine([], 500)).toBe(-1);
	});

	it('is the last line that has started', () => {
		expect(activeLyricsLine(lines, 1_000)).toBe(0);
		expect(activeLyricsLine(lines, 8_999)).toBe(1);
		expect(activeLyricsLine(lines, 60_000)).toBe(2);
	});
});
