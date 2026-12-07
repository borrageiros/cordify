import { describe, expect, it } from 'vitest';
import { decidePresence, type PresenceChange } from './voice-presence.ts';

const base: PresenceChange = {
	botUserId: 'bot',
	botChannelId: 'voice-1',
	userId: 'user',
	oldChannelId: 'voice-1',
	newChannelId: null,
	humansInBotChannel: 0
};

describe('decidePresence', () => {
	it('leaves when the last person leaves the channel', () => {
		expect(decidePresence(base)).toEqual({ kind: 'leave', reason: 'channel empty' });
	});

	it('leaves when the last person moves to another channel', () => {
		expect(decidePresence({ ...base, newChannelId: 'voice-2' })).toMatchObject({ kind: 'leave' });
	});

	it('stays while someone is still in the channel', () => {
		expect(decidePresence({ ...base, humansInBotChannel: 1 })).toEqual({ kind: 'stay' });
	});

	it('ignores changes in other channels', () => {
		expect(decidePresence({ ...base, oldChannelId: 'voice-2', newChannelId: null })).toEqual({
			kind: 'stay'
		});
		expect(decidePresence({ ...base, oldChannelId: null, newChannelId: 'voice-1' })).toEqual({
			kind: 'stay'
		});
	});

	it('leaves when the bot is disconnected or moved', () => {
		const bot = { ...base, userId: 'bot', humansInBotChannel: 3 };
		expect(decidePresence({ ...bot, newChannelId: null })).toEqual({
			kind: 'leave',
			reason: 'bot disconnected'
		});
		expect(decidePresence({ ...bot, newChannelId: 'voice-2' })).toEqual({
			kind: 'leave',
			reason: 'bot moved'
		});
	});

	it('stays when the bot joins its own channel', () => {
		expect(
			decidePresence({ ...base, userId: 'bot', oldChannelId: null, newChannelId: 'voice-1' })
		).toEqual({
			kind: 'stay'
		});
	});
});
