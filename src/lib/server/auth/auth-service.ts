import type { Logger } from '../logger.ts';
import {
	authorizeUrl,
	avatarUrl,
	exchangeCode,
	fetchGuildIds,
	fetchUser,
	type OAuthClient,
	type OAuthToken
} from './discord-oauth.ts';
import type { Session, SessionStore } from './session-store.ts';

/** How long the user's guild list is trusted before reading it again from Discord. */
export const GUILDS_TTL_MS = 10 * 60_000;

/** What an Activity login gives back. */
export interface ActivityLogin {
	readonly sessionToken: string;
	readonly accessToken: string;
}

/** Web login with Discord, and the sessions it creates. */
export class AuthService {
	constructor(
		private readonly oauth: OAuthClient,
		private readonly store: SessionStore,
		private readonly log: Logger
	) {}

	loginUrl(redirectUri: string, state: string): string {
		return authorizeUrl(this.oauth.clientId, redirectUri, state);
	}

	/**
	 * Finishes the OAuth flow: exchanges the code, reads the user and their guilds,
	 * and creates a session.
	 * @returns the session token for the cookie.
	 */
	async completeLogin(code: string, redirectUri: string): Promise<string> {
		return this.#signIn(await exchangeCode(this.oauth, code, redirectUri), null);
	}

	/**
	 * Login inside a Discord Activity, with a code from the SDK's `authorize()`, which is issued
	 * without a redirect URI. Each launch signs in again, so the session of `previousToken`, if
	 * any, is replaced instead of left behind.
	 * @param guildId the guild the Activity was opened in, which becomes the only one the session
	 *   reaches; `null` in a DM.
	 * @returns the session token for the cookie, and the access token for the SDK's
	 *   `authenticate()`.
	 */
	async completeActivityLogin(
		code: string,
		guildId: string | null,
		previousToken: string | null
	): Promise<ActivityLogin> {
		const token = await exchangeCode(this.oauth, code);
		const sessionToken = await this.#signIn(token, guildId);
		if (previousToken !== null) this.store.delete(previousToken);
		return { sessionToken, accessToken: token.accessToken };
	}

	async #signIn(token: OAuthToken, activityGuildId: string | null): Promise<string> {
		const [user, guildIds] = await Promise.all([
			fetchUser(this.oauth, token),
			fetchGuildIds(this.oauth, token)
		]);
		this.log.info('user signed in', { userId: user.id });
		return this.store.create({
			user: {
				id: user.id,
				username: user.username,
				displayName: user.global_name ?? user.username,
				avatarUrl: avatarUrl(user)
			},
			token,
			guildIds: new Set(guildIds),
			guildsFetchedAt: Date.now(),
			activityGuildId
		});
	}

	/** Web sessions that have not expired, for the admin statistics. */
	activeSessions(): number {
		this.store.sweep();
		return this.store.size;
	}

	getSession(token: string): Session | undefined {
		return this.store.get(token);
	}

	logout(token: string): void {
		this.store.delete(token);
	}

	/**
	 * The guilds the session reaches: those the user is in, read again from Discord when older
	 * than `GUILDS_TTL_MS`, or in an Activity only the guild it was opened in. If reading them
	 * fails (expired token, Discord down), the last known list is kept.
	 */
	async guildIds(session: Session): Promise<ReadonlySet<string>> {
		const guildIds = await this.#userGuildIds(session);
		const only = session.activityGuildId;
		if (only === null) return guildIds;
		return guildIds.has(only) ? new Set([only]) : new Set();
	}

	async #userGuildIds(session: Session): Promise<ReadonlySet<string>> {
		const isFresh = Date.now() - session.guildsFetchedAt < GUILDS_TTL_MS;
		if (isFresh || session.token.expiresAt <= Date.now()) return session.guildIds;
		try {
			session.guildIds = new Set(await fetchGuildIds(this.oauth, session.token));
			session.guildsFetchedAt = Date.now();
		} catch (error) {
			this.log.warn('could not refresh user guilds', { userId: session.user.id, error });
		}
		return session.guildIds;
	}

	sweep(): void {
		this.store.sweep();
	}
}
