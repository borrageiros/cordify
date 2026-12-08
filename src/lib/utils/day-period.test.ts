import { describe, expect, it } from 'vitest';
import { dayPeriodOf } from './day-period.ts';

describe('dayPeriodOf', () => {
	it('splits the day at 6, 12 and 20 hours', () => {
		expect(dayPeriodOf(6)).toBe('morning');
		expect(dayPeriodOf(11)).toBe('morning');
		expect(dayPeriodOf(12)).toBe('afternoon');
		expect(dayPeriodOf(19)).toBe('afternoon');
		expect(dayPeriodOf(20)).toBe('evening');
	});

	it('treats the small hours as evening', () => {
		expect(dayPeriodOf(0)).toBe('evening');
		expect(dayPeriodOf(5)).toBe('evening');
	});
});
