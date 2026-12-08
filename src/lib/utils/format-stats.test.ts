import { describe, expect, it } from 'vitest';
import { durationParts, hoursAndMinutes, toMegabytes } from './format-stats.ts';

describe('durationParts', () => {
	it('splits a duration into days, hours and minutes, dropping seconds', () => {
		const ms = ((2 * 24 + 3) * 60 + 4) * 60_000 + 59_000;
		expect(durationParts(ms)).toEqual({ days: 2, hours: 3, minutes: 4 });
	});

	it('never goes negative', () => {
		expect(durationParts(-5)).toEqual({ days: 0, hours: 0, minutes: 0 });
	});
});

describe('toMegabytes', () => {
	it('rounds to whole MiB', () => {
		expect(toMegabytes(1.6 * 1024 * 1024)).toBe(2);
	});
});

describe('hoursAndMinutes', () => {
	it('keeps every hour, past a day', () => {
		expect(hoursAndMinutes((30 * 60 + 15) * 60_000 + 59_000)).toEqual({ hours: 30, minutes: 15 });
	});

	it('never goes negative', () => {
		expect(hoursAndMinutes(-1)).toEqual({ hours: 0, minutes: 0 });
	});
});
