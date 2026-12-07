import { describe, expect, it } from 'vitest';
import { requireVoiceAccess, type GuildVoiceView } from './voice-access.ts';

function view(members: Record<string, string | null>): GuildVoiceView {
	return {
		isMember: (userId) => userId in members,
		voiceChannelOf: (userId) => members[userId] ?? null
	};
}

describe('requireVoiceAccess', () => {
	it('returns the user channel when the bot has no player', () => {
		expect(requireVoiceAccess(view({ u: 'voice-1' }), 'u', null)).toBe('voice-1');
	});

	it('allows users in the same channel as the bot', () => {
		expect(requireVoiceAccess(view({ u: 'voice-1' }), 'u', 'voice-1')).toBe('voice-1');
	});

	it('rejects users who are not members', () => {
		expect(() => requireVoiceAccess(view({}), 'u', null)).toThrow(
			expect.objectContaining({ code: 'NOT_IN_GUILD' })
		);
	});

	it('rejects users who are not in a voice channel', () => {
		expect(() => requireVoiceAccess(view({ u: null }), 'u', null)).toThrow(
			expect.objectContaining({ code: 'NOT_IN_VOICE_CHANNEL' })
		);
	});

	it('rejects users in another channel than the bot', () => {
		expect(() => requireVoiceAccess(view({ u: 'voice-2' }), 'u', 'voice-1')).toThrow(
			expect.objectContaining({ code: 'NOT_IN_SAME_VOICE_CHANNEL' })
		);
	});
});
