import { DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET } from '$app/env/private';
import { logger } from '../logger.ts';
import { singleton } from '../singleton.ts';
import { AuthService } from './auth-service.ts';
import { SessionStore } from './session-store.ts';

const SWEEP_INTERVAL_MS = 60 * 60_000;

/** The app-wide auth service. Expired sessions are swept hourly. */
export function getAuth(): AuthService {
	return singleton('auth', () => {
		const auth = new AuthService(
			{ clientId: DISCORD_CLIENT_ID, clientSecret: DISCORD_CLIENT_SECRET, fetcher: fetch },
			new SessionStore(),
			logger
		);
		// unref: sweeping must not keep the process alive on shutdown.
		setInterval(() => {
			auth.sweep();
		}, SWEEP_INTERVAL_MS).unref();
		return auth;
	});
}
