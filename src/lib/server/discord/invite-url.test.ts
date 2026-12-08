import { describe, expect, it } from 'vitest';
import { BOT_PERMISSIONS, botInviteUrl } from './invite-url.ts';

describe('botInviteUrl', () => {
	it('asks for the bot and its commands, with the bot permissions', () => {
		const url = new URL(botInviteUrl('123'));
		expect(url.origin + url.pathname).toBe('https://discord.com/oauth2/authorize');
		expect(url.searchParams.get('client_id')).toBe('123');
		expect(url.searchParams.get('scope')).toBe('bot applications.commands');
		expect(url.searchParams.get('permissions')).toBe(BOT_PERMISSIONS);
	});
});
