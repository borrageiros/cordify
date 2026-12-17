import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { DISCORD_CLIENT_ID, PUBLIC_URL } from '$app/env/private';
import { isActivityLaunch } from '#lib/activity/launch-params.ts';

/** The page Discord opens for the Activity (through `/`). Outside Discord it has no use. */
export const load: PageServerLoad = ({ url }) => {
	if (!isActivityLaunch(url)) redirect(303, '/');
	return {
		/** Not a secret: the SDK needs it to talk to the Discord client. */
		clientId: DISCORD_CLIENT_ID,
		/** Where links to the app's own pages open, outside Discord. */
		publicUrl: PUBLIC_URL ?? null
	};
};
