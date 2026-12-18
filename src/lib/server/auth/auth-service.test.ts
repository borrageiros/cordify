import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLogger } from '../logger.ts';
import { AuthService, GUILDS_TTL_MS } from './auth-service.ts';
import { SESSION_TTL_MS, SessionStore } from './session-store.ts';

const silentLogger = createLogger('error', () => undefined);

function discordApi(guilds: () => { id: string }[]): typeof fetch {
	return vi.fn<typeof fetch>((input) => {
		const path = new URL(input instanceof Request ? input.url : input).pathname;
		if (path.endsWith('/oauth2/token')) {
			return Promise.resolve(
				Response.json({ access_token: 'abc', token_type: 'Bearer', expires_in: 3600 })
			);
		}
		if (path.endsWith('/users/@me')) {
			return Promise.resolve(
				Response.json({ id: '1', username: 'user', global_name: null, avatar: null })
			);
		}
		return Promise.resolve(Response.json(guilds()));
	});
}

function createAuth(guilds: () => { id: string }[]): AuthService {
	return new AuthService(
		{ clientId: 'id', clientSecret: 'secret', fetcher: discordApi(guilds) },
		new SessionStore(),
		silentLogger
	);
}

describe('AuthService', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('creates a session with the user and their guilds', async () => {
		const auth = createAuth(() => [{ id: 'g1' }]);
		const session = auth.getSession(await auth.completeLogin('code', 'uri'));

		expect(session?.user).toMatchObject({ id: '1', displayName: 'user' });
		expect([...(session?.guildIds ?? [])]).toEqual(['g1']);
	});

	it('signs in from an Activity with the access token for the SDK', async () => {
		const auth = createAuth(() => [{ id: 'g1' }]);
		const login = await auth.completeActivityLogin('code', null, null);

		expect(login.accessToken).toBe('abc');
		expect(auth.getSession(login.sessionToken)?.user.id).toBe('1');
	});

	it('replaces the previous session when an Activity signs in again', async () => {
		const auth = createAuth(() => []);
		const first = await auth.completeActivityLogin('code', null, null);
		const second = await auth.completeActivityLogin('code', null, first.sessionToken);

		expect(auth.getSession(first.sessionToken)).toBeUndefined();
		expect(auth.getSession(second.sessionToken)).toBeDefined();
	});

	it('reaches only the guild an Activity was opened in', async () => {
		const auth = createAuth(() => [{ id: 'g1' }, { id: 'g2' }]);
		const login = await auth.completeActivityLogin('code', 'g2', null);
		const session = auth.getSession(login.sessionToken);
		if (session === undefined) throw new Error('no session');

		expect([...(await auth.guildIds(session))]).toEqual(['g2']);
	});

	it('keeps an Activity to its guild after reading the guilds again', async () => {
		const auth = createAuth(() => [{ id: 'g1' }, { id: 'g2' }]);
		const login = await auth.completeActivityLogin('code', 'g1', null);
		const session = auth.getSession(login.sessionToken);
		if (session === undefined) throw new Error('no session');

		vi.advanceTimersByTime(GUILDS_TTL_MS);
		expect([...(await auth.guildIds(session))]).toEqual(['g1']);
	});

	it('reaches no guild from an Activity opened in a guild the user is not in', async () => {
		const auth = createAuth(() => [{ id: 'g1' }]);
		const login = await auth.completeActivityLogin('code', 'g9', null);
		const session = auth.getSession(login.sessionToken);
		if (session === undefined) throw new Error('no session');

		expect((await auth.guildIds(session)).size).toBe(0);
	});

	it('reaches every guild of the user from an Activity opened in a DM', async () => {
		const auth = createAuth(() => [{ id: 'g1' }, { id: 'g2' }]);
		const login = await auth.completeActivityLogin('code', null, null);
		const session = auth.getSession(login.sessionToken);
		if (session === undefined) throw new Error('no session');

		expect((await auth.guildIds(session)).size).toBe(2);
	});

	it('reads the guilds again once they are stale', async () => {
		let guilds = [{ id: 'g1' }];
		const auth = createAuth(() => guilds);
		const session = auth.getSession(await auth.completeLogin('code', 'uri'));
		if (session === undefined) throw new Error('no session');

		guilds = [{ id: 'g1' }, { id: 'g2' }];
		expect((await auth.guildIds(session)).size).toBe(1);

		vi.advanceTimersByTime(GUILDS_TTL_MS);
		expect((await auth.guildIds(session)).size).toBe(2);
	});

	it('keeps the last guilds when Discord fails', async () => {
		let fail = false;
		const auth = createAuth(() => {
			if (fail) throw new Error('down');
			return [{ id: 'g1' }];
		});
		const session = auth.getSession(await auth.completeLogin('code', 'uri'));
		if (session === undefined) throw new Error('no session');

		fail = true;
		vi.advanceTimersByTime(GUILDS_TTL_MS);
		expect([...(await auth.guildIds(session))]).toEqual(['g1']);
	});

	it('counts the sessions that have not expired', async () => {
		const auth = createAuth(() => []);
		await auth.completeLogin('code', 'uri');
		await auth.completeLogin('code', 'uri');
		expect(auth.activeSessions()).toBe(2);

		vi.advanceTimersByTime(SESSION_TTL_MS);
		expect(auth.activeSessions()).toBe(0);
	});

	it('ends the session on logout', async () => {
		const auth = createAuth(() => []);
		const token = await auth.completeLogin('code', 'uri');
		auth.logout(token);
		expect(auth.getSession(token)).toBeUndefined();
	});
});
