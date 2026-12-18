/**
 * In-memory sessions. The cookie holds a random token; the store keys sessions by its SHA-256,
 * so the raw token is never kept. Sessions are lost on restart, like queues.
 */
import { createHash, randomBytes } from 'node:crypto';
import type { OAuthToken } from './discord-oauth.ts';
import type { SessionUser } from '#lib/types/user.ts';

export const SESSION_TTL_MS = 7 * 24 * 60 * 60_000;

export interface Session {
	readonly user: SessionUser;
	readonly token: OAuthToken;
	guildIds: ReadonlySet<string>;
	/** When `guildIds` was last read from Discord, in epoch milliseconds. */
	guildsFetchedAt: number;
	/**
	 * The guild the Discord Activity was opened in: the session reaches only that one. `null` for
	 * a web login, and for an Activity opened in a DM.
	 */
	readonly activityGuildId: string | null;
	readonly expiresAt: number;
}

export type NewSession = Omit<Session, 'expiresAt'>;

function hash(token: string): string {
	return createHash('sha256').update(token).digest('hex');
}

/** A new random token: 32 bytes, URL-safe. */
export function createToken(): string {
	return randomBytes(32).toString('base64url');
}

export class SessionStore {
	readonly #sessions = new Map<string, Session>();

	/** Stores a session and returns the token for its cookie. */
	create(data: NewSession): string {
		const token = createToken();
		this.#sessions.set(hash(token), { ...data, expiresAt: Date.now() + SESSION_TTL_MS });
		return token;
	}

	/** The session of `token`, unless it does not exist or has expired. */
	get(token: string): Session | undefined {
		const key = hash(token);
		const session = this.#sessions.get(key);
		if (session === undefined) return undefined;
		if (session.expiresAt <= Date.now()) {
			this.#sessions.delete(key);
			return undefined;
		}
		return session;
	}

	delete(token: string): void {
		this.#sessions.delete(hash(token));
	}

	/** Removes expired sessions. */
	sweep(): void {
		const now = Date.now();
		for (const [key, session] of this.#sessions) {
			if (session.expiresAt <= now) this.#sessions.delete(key);
		}
	}

	get size(): number {
		return this.#sessions.size;
	}
}
