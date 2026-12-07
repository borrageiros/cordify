export const BASE_RETRY_DELAY_MS = 60_000;
export const MAX_RETRY_DELAY_MS = 60 * 60_000;

/** Delay before probing a failing node again: doubles with each failure, up to an hour. */
export function retryDelayMs(failures: number): number {
	const exponent = Math.max(failures - 1, 0);
	return Math.min(BASE_RETRY_DELAY_MS * 2 ** exponent, MAX_RETRY_DELAY_MS);
}
