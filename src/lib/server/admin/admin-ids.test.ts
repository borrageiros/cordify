import { describe, expect, it } from 'vitest';
import { adminIdsSchema } from './admin-ids.ts';

describe('adminIdsSchema', () => {
	it('splits the ids, ignoring spaces and empty entries', () => {
		expect(adminIdsSchema.parse(' 123, 456,,789 ')).toEqual(['123', '456', '789']);
	});

	it('means no admins when unset or empty', () => {
		expect(adminIdsSchema.parse(undefined)).toEqual([]);
		expect(adminIdsSchema.parse('')).toEqual([]);
	});

	it('rejects anything that is not a Discord id', () => {
		expect(adminIdsSchema.safeParse('123,abc').success).toBe(false);
	});
});
