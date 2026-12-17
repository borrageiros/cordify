/**
 * Discord OAuth2 (authorization code flow) with the `identify` and `guilds` scopes:
 * who the user is and which guilds they are in. The access token is kept to refresh the guilds.
 */
import { z } from 'zod';

const DISCORD_API = 'https://discord.com/api/v10';
/** Origin of the consent screen, the only external origin the app redirects to. */
export const DISCORD_ORIGIN = 'https://discord.com';
const AUTHORIZE_URL = `${DISCORD_ORIGIN}/oauth2/authorize`;
const REQUEST_TIMEOUT_MS = 10_000;
export const OAUTH_SCOPES = ['identify', 'guilds'] as const;

export interface OAuthClient {
	readonly clientId: string;
	readonly clientSecret: string;
	readonly fetcher: typeof fetch;
}

const tokenSchema = z.object({
	access_token: z.string().min(1),
	token_type: z.literal('Bearer'),
	expires_in: z.number().positive()
});

const userSchema = z.object({
	id: z.string(),
	username: z.string(),
	global_name: z.string().nullable().optional(),
	avatar: z.string().nullable()
});

const guildsSchema = z.array(z.object({ id: z.string() }));

export interface OAuthToken {
	readonly accessToken: string;
	/** Epoch milliseconds. */
	readonly expiresAt: number;
}

export type DiscordUser = z.infer<typeof userSchema>;

/** URL of Discord's consent screen. `state` must come back unchanged to the callback. */
export function authorizeUrl(clientId: string, redirectUri: string, state: string): string {
	const params = new URLSearchParams({
		client_id: clientId,
		redirect_uri: redirectUri,
		response_type: 'code',
		scope: OAUTH_SCOPES.join(' '),
		state,
		prompt: 'none'
	});
	return `${AUTHORIZE_URL}?${params.toString()}`;
}

async function requestJson(client: OAuthClient, path: string, init: RequestInit): Promise<unknown> {
	const response = await client.fetcher(`${DISCORD_API}${path}`, {
		...init,
		signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
	});
	if (!response.ok) throw new Error(`discord ${path} responded ${String(response.status)}`);
	return response.json();
}

/**
 * Exchanges an authorization code for an access token.
 * @param redirectUri required for codes from the web callback; codes from the Activity SDK have none.
 */
export async function exchangeCode(
	client: OAuthClient,
	code: string,
	redirectUri?: string
): Promise<OAuthToken> {
	const params = new URLSearchParams({ grant_type: 'authorization_code', code });
	if (redirectUri !== undefined) params.set('redirect_uri', redirectUri);
	const body = await requestJson(client, '/oauth2/token', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded',
			Authorization: `Basic ${btoa(`${client.clientId}:${client.clientSecret}`)}`
		},
		body: params
	});
	const token = tokenSchema.parse(body);
	return { accessToken: token.access_token, expiresAt: Date.now() + token.expires_in * 1000 };
}

function bearer(token: OAuthToken): RequestInit {
	return { headers: { Authorization: `Bearer ${token.accessToken}` } };
}

export async function fetchUser(client: OAuthClient, token: OAuthToken): Promise<DiscordUser> {
	return userSchema.parse(await requestJson(client, '/users/@me', bearer(token)));
}

/** Ids of every guild the user is in. */
export async function fetchGuildIds(client: OAuthClient, token: OAuthToken): Promise<string[]> {
	const guilds = guildsSchema.parse(await requestJson(client, '/users/@me/guilds', bearer(token)));
	return guilds.map((guild) => guild.id);
}

/** Avatar URL of a user, or their default avatar when they have none. */
export function avatarUrl(user: Pick<DiscordUser, 'id' | 'avatar'>): string {
	if (user.avatar !== null) {
		return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`;
	}
	const index = (BigInt(user.id) >> 22n) % 6n;
	return `https://cdn.discordapp.com/embed/avatars/${index.toString()}.png`;
}
