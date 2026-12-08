import { describe, expect, it } from 'vitest';
import { toLavalinkBands } from './equalizer-bands.ts';
import { FLAT_EQUALIZER, MAX_EQUALIZER_LEVEL } from '#lib/types/equalizer.ts';

describe('toLavalinkBands', () => {
	it('sends all fifteen bands, each app band driving three neighbours', () => {
		const bands = toLavalinkBands({ ...FLAT_EQUALIZER, bass: 1, treble: -1 });
		expect(bands.map(({ band }) => band)).toEqual([...Array(15).keys()]);
		expect(bands.slice(0, 3).every(({ gain }) => gain > 0)).toBe(true);
		expect(bands.slice(3, 12).every(({ gain }) => gain === 0)).toBe(true);
		expect(bands.slice(12).every(({ gain }) => gain < 0)).toBe(true);
	});

	it('keeps gains within the range that does not mute or clip a band', () => {
		const loudest = toLavalinkBands({ ...FLAT_EQUALIZER, mid: MAX_EQUALIZER_LEVEL });
		const quietest = toLavalinkBands({ ...FLAT_EQUALIZER, mid: -MAX_EQUALIZER_LEVEL });
		for (const { gain } of [...loudest, ...quietest]) {
			expect(gain).toBeGreaterThan(-0.25);
			expect(gain).toBeLessThan(0.25);
		}
	});
});
