import { describe, expect, it } from 'vitest';
import { AppError, toErrorCode } from './errors.ts';

describe('toErrorCode', () => {
	it('returns the code of a domain error', () => {
		expect(toErrorCode(new AppError('INTERNAL', 'test'))).toBe('INTERNAL');
	});

	it('returns INTERNAL for anything else', () => {
		expect(toErrorCode(new Error('unexpected'))).toBe('INTERNAL');
		expect(toErrorCode('not an error')).toBe('INTERNAL');
	});
});
