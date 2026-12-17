import { defineEnvVars } from '@sveltejs/kit/env';
import { z } from 'zod';
import { adminIdsSchema } from '#lib/server/admin/admin-ids.ts';
import { envFlagSchema } from '#lib/server/env-flag.ts';
import { LOG_LEVELS } from '#lib/server/log-level.ts';

/** Environment variables, validated when the app starts. Document every one in `.env.example`. */
export const variables = defineEnvVars({
	LOG_LEVEL: {
		description: 'Minimum level the logger writes.',
		schema: z.enum(LOG_LEVELS).default('info')
	},
	DISCORD_TOKEN: {
		description: 'Bot token, from the Discord Developer Portal (Bot > Token). Secret.',
		schema: z.string().min(1)
	},
	DISCORD_CLIENT_ID: {
		description: 'Application id, from the Discord Developer Portal (General Information).',
		schema: z.string().regex(/^\d+$/)
	},
	DISCORD_CLIENT_SECRET: {
		description: 'OAuth2 client secret, from the Discord Developer Portal (OAuth2). Secret.',
		schema: z.string().min(1)
	},
	PUBLIC_URL: {
		description:
			'Public URL of the web app, such as https://cordify.example.com. Optional: without it, bot messages do not link to the web.',
		// An empty value, as `.env.example` leaves it, means unset.
		schema: z.preprocess(
			(value) => (value === '' ? undefined : value),
			z
				.url({ protocol: /^https?$/ })
				.transform((url) => url.replace(/\/+$/, ''))
				.optional()
		)
	},
	ACTIVITY_ENABLED: {
		description:
			'Whether Activities are enabled for the app in the Discord Developer Portal. Adds the "Open in Discord" button to the bot panel. Optional: false by default.',
		schema: envFlagSchema
	},
	ADMIN_USER_IDS: {
		description:
			'Discord user ids of the bot admins, separated by commas. They can open /admin. Optional: empty means no admins.',
		schema: adminIdsSchema
	},
	DATABASE_PATH: {
		description: 'SQLite file for history and library. Its folder is created if missing.',
		schema: z.string().min(1).default('data/cordify.db')
	}
});
