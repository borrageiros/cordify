import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SESSION_TTL_MS, SessionStore, type NewSession } from './session-store.ts';

const data: NewSession = {
	user: { id: '1', username: 'user', displayName: 'User', avatarUrl: 'https://example.com/a.png' },
	token: { accessToken: 'access', expiresAt: Number.MAX_SAFE_INTEGER },
	guildIds: new Set(['g']),
	guildsFetchedAt: 0,
	activityGuildId: null
};

describe('SessionStore', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('finds a session by its token', () => {
		const store = new SessionStore();
		const token = store.create(data);
		expect(store.get(token)?.user.id).toBe('1');
		expect(store.get('other')).toBeUndefined();
	});

	it('creates a different random token each time', () => {
		const store = new SessionStore();
		expect(store.create(data)).not.toBe(store.create(data));
	});

	it('forgets sessions on logout', () => {
		const store = new SessionStore();
		const token = store.create(data);
		store.delete(token);
		expect(store.get(token)).toBeUndefined();
	});

	it('expires sessions after the TTL', () => {
		const store = new SessionStore();
		const token = store.create(data);
		vi.advanceTimersByTime(SESSION_TTL_MS);
		expect(store.get(token)).toBeUndefined();
	});

	it('sweeps expired sessions', () => {
		const store = new SessionStore();
		store.create(data);
		vi.advanceTimersByTime(SESSION_TTL_MS);
		store.sweep();
		expect(store.size).toBe(0);
	});
});
