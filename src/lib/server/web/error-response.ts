import { AppError, toErrorCode } from '../errors.ts';
import type { Logger } from '../logger.ts';
import type { ErrorCode, WebError } from '#lib/types/errors.ts';

const STATUS_BY_CODE: Partial<Record<ErrorCode, number>> = {
	INTERNAL: 500,
	NOT_SIGNED_IN: 401,
	LOGIN_FAILED: 401,
	NOT_IN_GUILD: 403,
	NOT_IN_VOICE_CHANNEL: 403,
	NOT_IN_SAME_VOICE_CHANNEL: 403,
	NO_NODE_AVAILABLE: 503,
	VOICE_CONNECTION_FAILED: 503,
	INVALID_REQUEST: 400
};

/**
 * The code and parameters to show for a failed web request. Unexpected errors are logged and
 * reported as `INTERNAL`, without details.
 */
export function toWebError(
	error: unknown,
	log: Logger,
	context: Record<string, unknown>
): WebError {
	if (!(error instanceof AppError)) log.error('web request failed', { ...context, error });
	return { code: toErrorCode(error), params: error instanceof AppError ? error.params : {} };
}

/** JSON response for a failed web request: `{ code, params }`, which the UI translates. */
export function errorResponse(
	error: unknown,
	log: Logger,
	context: Record<string, unknown>
): Response {
	const webError = toWebError(error, log, context);
	return Response.json(webError, { status: STATUS_BY_CODE[webError.code] ?? 409 });
}
