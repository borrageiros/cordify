import { describe, expect, it } from 'vitest';
import {
	EQUALIZER_PRESETS,
	equalizerSchema,
	FLAT_EQUALIZER,
	presetOf,
	PRESET_LEVELS
} from './equalizer.ts';

describe('presetOf', () => {
	it('names the preset whose levels match', () => {
		expect(presetOf(FLAT_EQUALIZER)).toBe('flat');
		expect(presetOf({ ...PRESET_LEVELS.rock })).toBe('rock');
	});

	it('is null for levels set by hand', () => {
		expect(presetOf({ ...FLAT_EQUALIZER, mid: 1 })).toBeNull();
	});
});

describe('PRESET_LEVELS', () => {
	it('are valid and different from each other', () => {
		for (const preset of EQUALIZER_PRESETS) {
			expect(equalizerSchema.safeParse(PRESET_LEVELS[preset]).success, preset).toBe(true);
			expect(presetOf(PRESET_LEVELS[preset])).toBe(preset);
		}
	});
});

describe('equalizerSchema', () => {
	it('rejects levels out of range, fractional ones and missing bands', () => {
		expect(equalizerSchema.safeParse({ ...FLAT_EQUALIZER, bass: 6 }).success).toBe(false);
		expect(equalizerSchema.safeParse({ ...FLAT_EQUALIZER, bass: 1.5 }).success).toBe(false);
		expect(equalizerSchema.safeParse({ bass: 0 }).success).toBe(false);
	});
});
