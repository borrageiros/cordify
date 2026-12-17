import { describe, expect, it } from 'vitest';
import { envFlagSchema } from './env-flag.ts';

describe('envFlagSchema', () => {
	it('is off when unset or empty', () => {
		expect(envFlagSchema.parse(undefined)).toBe(false);
		expect(envFlagSchema.parse('')).toBe(false);
	});

	it('reads the usual words for on and off', () => {
		expect(envFlagSchema.parse('true')).toBe(true);
		expect(envFlagSchema.parse('1')).toBe(true);
		expect(envFlagSchema.parse('false')).toBe(false);
	});

	it('rejects anything else, so a typo does not pass for off', () => {
		expect(envFlagSchema.safeParse('ture').success).toBe(false);
	});
});
