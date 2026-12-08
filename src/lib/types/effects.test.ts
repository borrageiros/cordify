import { describe, expect, it } from 'vitest';
import {
	EFFECT_PRESETS,
	effectPresetOf,
	effectsSchema,
	NORMAL_EFFECTS,
	playbackRate,
	PRESET_EFFECTS
} from './effects.ts';

describe('effectPresetOf', () => {
	it('names the preset whose values match', () => {
		expect(effectPresetOf(NORMAL_EFFECTS)).toBe('normal');
		expect(effectPresetOf({ ...PRESET_EFFECTS.nightcore })).toBe('nightcore');
		expect(effectPresetOf({ ...PRESET_EFFECTS.vaporwave })).toBe('vaporwave');
	});

	it('is null for values set by hand', () => {
		expect(effectPresetOf({ ...NORMAL_EFFECTS, pitch: 105 })).toBeNull();
		expect(effectPresetOf({ ...PRESET_EFFECTS.nightcore, speed: 125 })).toBeNull();
	});
});

describe('effectsSchema', () => {
	it('accepts every preset', () => {
		for (const preset of EFFECT_PRESETS) {
			expect(effectsSchema.safeParse(PRESET_EFFECTS[preset]).success).toBe(true);
		}
	});

	it('rejects values out of range or off the step', () => {
		expect(effectsSchema.safeParse({ ...NORMAL_EFFECTS, speed: 45 }).success).toBe(false);
		expect(effectsSchema.safeParse({ ...NORMAL_EFFECTS, speed: 205 }).success).toBe(false);
		expect(effectsSchema.safeParse({ ...NORMAL_EFFECTS, pitch: 103 }).success).toBe(false);
	});
});

describe('playbackRate', () => {
	it('follows the speed only', () => {
		expect(playbackRate(NORMAL_EFFECTS)).toBe(1);
		expect(playbackRate(PRESET_EFFECTS.nightcore)).toBe(1.3);
		expect(playbackRate({ ...NORMAL_EFFECTS, pitch: 150 })).toBe(1);
	});
});
