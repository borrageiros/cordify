import type { ErrorCode } from '#lib/types/errors.ts';

/** Values for the placeholders of the error's translated message. */
export type ErrorParams = Readonly<Record<string, string | number>>;

/**
 * Base class for domain errors: expected failures that are shown to the user.
 * The `message` is for logs only; users see the translation of `code`, filled with `params`.
 */
export class AppError extends Error {
	override readonly name: string = 'AppError';
	readonly params: ErrorParams;

	constructor(
		readonly code: ErrorCode,
		message: string,
		options: ErrorOptions & { params?: ErrorParams } = {}
	) {
		super(message, options);
		this.params = options.params ?? {};
	}
}

/** Gives the error code to show for any caught value: its own for domain errors, `INTERNAL` otherwise. */
export function toErrorCode(error: unknown): ErrorCode {
	return error instanceof AppError ? error.code : 'INTERNAL';
}
