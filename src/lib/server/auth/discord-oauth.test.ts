import { describe, expect, it, vi } from 'vitest';
import { authorizeUrl, avatarUrl, exchangeCode } from './discord-oauth.ts';

describe('authorizeUrl', () => {
	it('asks for the identify and guilds scopes and carries the state', () => {
		const url = new URL(authorizeUrl('123', 'http://localhost:5173/auth/callback', 'xyz'));
		expect(url.searchParams.get('client_id')).toBe('123');
		expect(url.searchParams.get('scope')).toBe('identify guilds');
		expect(url.searchParams.get('state')).toBe('xyz');
		expect(url.searchParams.get('redirect_uri')).toBe('http://localhost:5173/auth/callback');
	});
});

describe('exchangeCode', () => {
	it('authenticates with the client credentials and returns the token', async () => {
		const fetcher = vi.fn<typeof fetch>(() =>
			Promise.resolve(Response.json({ access_token: 'abc', token_type: 'Bearer', expires_in: 60 }))
		);
		const token = await exchangeCode(
			{ clientId: 'id', clientSecret: 'secret', fetcher },
			'code',
			'uri'
		);

		expect(token.accessToken).toBe('abc');
		const init = fetcher.mock.calls[0]?.[1];
		expect(init?.headers).toMatchObject({ Authorization: `Basic ${btoa('id:secret')}` });
	});

	it('sends the redirect URI only when the code was issued for one', async () => {
		const fetcher = vi.fn<typeof fetch>(() =>
			Promise.resolve(Response.json({ access_token: 'abc', token_type: 'Bearer', expires_in: 60 }))
		);
		const client = { clientId: 'id', clientSecret: 'secret', fetcher };
		await exchangeCode(client, 'code', 'uri');
		await exchangeCode(client, 'code');

		const redirectUris = fetcher.mock.calls.map(([, init]) =>
			init?.body instanceof URLSearchParams ? init.body.get('redirect_uri') : 'no form body'
		);
		expect(redirectUris).toEqual(['uri', null]);
	});

	it('fails when Discord rejects the code', async () => {
		const fetcher = vi.fn<typeof fetch>(() => Promise.resolve(new Response(null, { status: 400 })));
		await expect(
			exchangeCode({ clientId: 'id', clientSecret: 'secret', fetcher }, 'code', 'uri')
		).rejects.toThrow();
	});
});

describe('avatarUrl', () => {
	it('uses the custom avatar when there is one', () => {
		expect(avatarUrl({ id: '1', avatar: 'hash' })).toContain('/avatars/1/hash.png');
	});

	it('falls back to a default avatar', () => {
		expect(avatarUrl({ id: '80351110224678912', avatar: null })).toMatch(
			/embed\/avatars\/\d\.png$/
		);
	});
});
