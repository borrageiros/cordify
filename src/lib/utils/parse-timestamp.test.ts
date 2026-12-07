import { describe, expect, it } from 'vitest';
import { parseTimestamp } from './parse-timestamp.ts';

describe('parseTimestamp', () => {
	it.each([
		['90', 90_000],
		['0', 0],
		['1:30', 90_000],
		['01:05', 65_000],
		['1:02:30', 3_750_000],
		[' 2:00 ', 120_000]
	])('reads %s as %i ms', (input, expected) => {
		expect(parseTimestamp(input)).toBe(expected);
	});

	it.each(['', 'abc', '1:75', '1:60:00', '-5', '1.5', '1::30', ':30'])('rejects "%s"', (input) => {
		expect(parseTimestamp(input)).toBeUndefined();
	});
});
