import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TimeoutError, withTimeout } from './with-timeout.ts';

describe('withTimeout', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('resolves with the value when the promise settles in time', async () => {
		await expect(withTimeout(Promise.resolve('done'), 100)).resolves.toBe('done');
	});

	it('rejects with the original error when the promise rejects in time', async () => {
		const error = new Error('boom');
		await expect(withTimeout(Promise.reject(error), 100)).rejects.toBe(error);
	});

	it('rejects with TimeoutError when the promise takes too long', async () => {
		const pending = withTimeout(new Promise(() => undefined), 100);
		vi.advanceTimersByTime(100);
		await expect(pending).rejects.toBeInstanceOf(TimeoutError);
	});
});
