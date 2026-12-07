import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../errors.ts';
import { createLogger } from '../logger.ts';
import { errorResponse } from './error-response.ts';

describe('errorResponse', () => {
	const silentLogger = createLogger('error', () => undefined);

	it.each([
		['NOT_SIGNED_IN', 401],
		['NOT_IN_SAME_VOICE_CHANNEL', 403],
		['INVALID_REQUEST', 400],
		['NO_NODE_AVAILABLE', 503],
		['NOTHING_PLAYING', 409]
	] as const)('answers %s with status %i', (code, status) => {
		expect(errorResponse(new AppError(code, 'test'), silentLogger, {}).status).toBe(status);
	});

	it('returns the code and params for the UI to translate', async () => {
		const response = errorResponse(
			new AppError('NO_RESULTS', 'test', { params: { query: 'x' } }),
			silentLogger,
			{}
		);

		expect(await response.json()).toEqual({ code: 'NO_RESULTS', params: { query: 'x' } });
	});

	it('hides and logs unexpected errors', async () => {
		const write = vi.fn();
		const response = errorResponse(new Error('secret detail'), createLogger('error', write), {});

		expect(response.status).toBe(500);
		expect(await response.json()).toEqual({ code: 'INTERNAL', params: {} });
		expect(write).toHaveBeenCalledOnce();
	});
});
