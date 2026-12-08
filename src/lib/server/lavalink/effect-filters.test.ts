import { describe, expect, it } from 'vitest';
import { requiredFilters, toLavalinkFilters } from './effect-filters.ts';
import { NORMAL_EFFECTS, PRESET_EFFECTS } from '#lib/types/effects.ts';

describe('toLavalinkFilters', () => {
	it('turns speed and pitch into timescale factors', () => {
		expect(toLavalinkFilters(PRESET_EFFECTS.nightcore).timescale).toEqual({
			speed: 1.3,
			pitch: 1.3,
			rate: 1
		});
	});
});

describe('requiredFilters', () => {
	it('needs nothing for the normal sound', () => {
		expect(requiredFilters(NORMAL_EFFECTS)).toEqual([]);
	});

	it('needs timescale when speed or pitch change', () => {
		expect(requiredFilters(PRESET_EFFECTS.vaporwave)).toEqual(['timescale']);
		expect(requiredFilters({ ...NORMAL_EFFECTS, pitch: 105 })).toEqual(['timescale']);
	});
});
