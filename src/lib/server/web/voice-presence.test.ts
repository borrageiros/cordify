import { describe, expect, it } from 'vitest';
import { findVoicePresence } from './voice-presence.ts';

const guilds = [
	{ id: 'a', name: 'A', iconUrl: null },
	{ id: 'b', name: 'B', iconUrl: null }
];

describe('findVoicePresence', () => {
	it('finds the guild and channel the user is connected to', () => {
		expect(findVoicePresence(guilds, (id) => (id === 'b' ? 'General' : null))).toEqual({
			guild: guilds[1],
			channelName: 'General'
		});
	});

	it('is null when the user is in no voice channel', () => {
		expect(findVoicePresence(guilds, () => null)).toBeNull();
		expect(findVoicePresence([], () => 'General')).toBeNull();
	});
});
