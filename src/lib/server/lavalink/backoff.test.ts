import { describe, expect, it } from 'vitest';
import { BASE_RETRY_DELAY_MS, MAX_RETRY_DELAY_MS, retryDelayMs } from './backoff.ts';

describe('retryDelayMs', () => {
	it('starts at the base delay and doubles with each failure', () => {
		expect(retryDelayMs(1)).toBe(BASE_RETRY_DELAY_MS);
		expect(retryDelayMs(2)).toBe(BASE_RETRY_DELAY_MS * 2);
		expect(retryDelayMs(3)).toBe(BASE_RETRY_DELAY_MS * 4);
	});

	it('never exceeds the maximum delay', () => {
		expect(retryDelayMs(50)).toBe(MAX_RETRY_DELAY_MS);
	});
});
