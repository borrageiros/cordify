import { describe, expect, it } from 'vitest';
import { parseLrc } from './lrc.ts';

describe('parseLrc', () => {
	it('reads the time and text of each line', () => {
		expect(parseLrc('[00:17.12] I feel your breath\n[01:02.5]Second')).toEqual([
			{ timeMs: 17_120, text: 'I feel your breath' },
			{ timeMs: 62_500, text: 'Second' }
		]);
	});

	it('accepts times without a fraction or with milliseconds', () => {
		expect(parseLrc('[00:03]a\n[00:04.123]b').map((line) => line.timeMs)).toEqual([3_000, 4_123]);
	});

	it('keeps lines with only a time as pauses', () => {
		expect(parseLrc('[03:25.72] ')).toEqual([{ timeMs: 205_720, text: '' }]);
	});

	it('repeats a line for each of its times, in time order', () => {
		expect(parseLrc('[00:10.00][00:02.00]Chorus\n[00:05.00]Verse')).toEqual([
			{ timeMs: 2_000, text: 'Chorus' },
			{ timeMs: 5_000, text: 'Verse' },
			{ timeMs: 10_000, text: 'Chorus' }
		]);
	});

	it('skips metadata and untimed lines', () => {
		expect(parseLrc('[ar:Someone]\n[ti:Song]\nno time\n\n[00:01.00]Hi')).toEqual([
			{ timeMs: 1_000, text: 'Hi' }
		]);
	});
});
