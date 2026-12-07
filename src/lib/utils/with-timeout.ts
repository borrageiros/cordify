/** Thrown by `withTimeout` when the operation does not settle in time. */
export class TimeoutError extends Error {
	override readonly name: string = 'TimeoutError';

	constructor(readonly timeoutMs: number) {
		super(`Operation timed out after ${String(timeoutMs)} ms`);
	}
}

/**
 * Waits for `promise`, rejecting with `TimeoutError` if it takes longer than `timeoutMs`.
 * The underlying operation is not cancelled. For `fetch`, prefer `AbortSignal.timeout`.
 */
export async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const timeout = new Promise<never>((_resolve, reject) => {
		timer = setTimeout(() => {
			reject(new TimeoutError(timeoutMs));
		}, timeoutMs);
	});

	try {
		return await Promise.race([promise, timeout]);
	} finally {
		clearTimeout(timer);
	}
}
