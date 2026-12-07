import { describe, expect, it } from 'vitest';
import { formatDuration } from './format-duration.ts';

describe('formatDuration', () => {
	it('formats minutes and seconds', () => {
		expect(formatDuration(0)).toBe('0:00');
		expect(formatDuration(65_000)).toBe('1:05');
	});

	it('adds hours from one hour', () => {
		expect(formatDuration(3_725_000)).toBe('1:02:05');
	});

	it('ignores negative values and partial seconds', () => {
		expect(formatDuration(-500)).toBe('0:00');
		expect(formatDuration(1_999)).toBe('0:01');
	});
});
