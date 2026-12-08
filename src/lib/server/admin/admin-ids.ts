import { z } from 'zod';

/**
 * `ADMIN_USER_IDS`: Discord user ids separated by commas, with any spacing. Unset or empty
 * means no admins. Any id that is not a snowflake fails startup, so a typo never goes unnoticed.
 */
export const adminIdsSchema = z
	.string()
	.optional()
	.transform((value) =>
		(value ?? '')
			.split(',')
			.map((id) => id.trim())
			.filter((id) => id !== '')
	)
	.pipe(z.array(z.string().regex(/^\d+$/)));
