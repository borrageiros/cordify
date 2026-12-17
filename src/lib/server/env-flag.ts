import { z } from 'zod';

/**
 * An optional on/off environment variable: `true`, `1`, `yes` or `on` turn it on, their
 * opposites off, and unset or empty (as `.env.example` leaves it) means off.
 */
export const envFlagSchema = z
	.string()
	.optional()
	.transform((value) => (value === '' ? undefined : value))
	.pipe(z.stringbool().optional())
	.transform((value) => value ?? false);
