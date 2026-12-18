/**
 * Starts the app inside a Discord Activity: the SDK's handshake with the Discord client, the
 * URL mappings that let the browser reach cover art through Discord's proxy, and the login.
 * Browser only.
 */
import type { DiscordSDK } from '@discord/embedded-app-sdk';
import { resolve } from '$app/paths';
import { ACTIVITY_URL_MAPPINGS } from './url-mappings.ts';
import { activityLoginResponseSchema, type ActivityLoginRequest } from '#lib/types/activity.ts';

const LOGIN_TIMEOUT_MS = 15_000;

/**
 * Posts the code from `authorize()`, with the guild the Activity was opened in, and returns the
 * access token for `authenticate()`.
 */
async function signIn(code: string, guildId: string | null): Promise<string> {
	const body: ActivityLoginRequest = { code, guildId };
	const response = await fetch(resolve('/auth/activity'), {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(LOGIN_TIMEOUT_MS)
	});
	if (!response.ok) throw new Error(`activity login answered ${String(response.status)}`);
	return activityLoginResponseSchema.parse(await response.json()).accessToken;
}

/**
 * Connects to the Discord client and signs in, asking for consent the first time.
 * Each launch signs in again: the server replaces the previous session, and the new one reaches
 * only the guild the Activity was opened in.
 * @throws when this page is not inside Discord, the user declines, or the login fails.
 */
export async function connectActivity(clientId: string): Promise<DiscordSDK> {
	// Imported here, not at the top: the SDK reads `window` as it loads, which breaks SSR.
	const { DiscordSDK, patchUrlMappings } = await import('@discord/embedded-app-sdk');
	const sdk = new DiscordSDK(clientId);
	await sdk.ready();
	patchUrlMappings([...ACTIVITY_URL_MAPPINGS], { patchSrcAttributes: true });
	const { code } = await sdk.commands.authorize({
		client_id: clientId,
		response_type: 'code',
		state: '',
		prompt: 'none',
		scope: ['identify', 'guilds']
	});
	await sdk.commands.authenticate({ access_token: await signIn(code, sdk.guildId) });
	return sdk;
}
