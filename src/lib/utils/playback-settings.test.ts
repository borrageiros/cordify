import { describe, expect, it } from 'vitest';
import { hasSettingsOn, type PlaybackSettings } from './playback-settings.ts';
import { NORMAL_EFFECTS, PRESET_EFFECTS } from '#lib/types/effects.ts';
import { FLAT_EQUALIZER, PRESET_LEVELS } from '#lib/types/equalizer.ts';

function settings(overrides: Partial<PlaybackSettings> = {}): PlaybackSettings {
	return { equalizer: FLAT_EQUALIZER, effects: NORMAL_EFFECTS, sleep: null, ...overrides };
}

describe('hasSettingsOn', () => {
	it('is off with a flat equalizer, no effect and no sleep timer', () => {
		expect(hasSettingsOn(settings())).toBe(false);
	});

	it('is on with an equalizer preset', () => {
		expect(hasSettingsOn(settings({ equalizer: PRESET_LEVELS.rock }))).toBe(true);
	});

	it('is on with an equalizer set by hand', () => {
		expect(hasSettingsOn(settings({ equalizer: { ...FLAT_EQUALIZER, mid: 1 } }))).toBe(true);
	});

	it('is on with an effect', () => {
		expect(hasSettingsOn(settings({ effects: PRESET_EFFECTS.nightcore }))).toBe(true);
	});

	it('is on while the sleep timer runs', () => {
		expect(hasSettingsOn(settings({ sleep: { kind: 'endOfTrack' } }))).toBe(true);
	});
});
