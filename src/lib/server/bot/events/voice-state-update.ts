import type { VoiceState } from 'discord.js';
import { humansInChannel } from '#lib/server/discord/voice-view.ts';
import type { PlayerService } from '#lib/server/player/player-service.ts';
import { decidePresence } from './voice-presence.ts';

/** Leaves (and clears the queue) when the bot's channel empties or the bot is disconnected or moved. */
export function createVoiceStateHandler(
	players: PlayerService
): (oldState: VoiceState, newState: VoiceState) => Promise<void> {
	return async (oldState, newState) => {
		const { guild } = newState;
		const player = players.find(guild.id);
		const botUserId = guild.client.user.id;
		if (player === undefined) return;

		const decision = decidePresence({
			botUserId,
			botChannelId: player.voiceChannelId,
			userId: newState.id,
			oldChannelId: oldState.channelId,
			newChannelId: newState.channelId,
			humansInBotChannel: humansInChannel(guild, player.voiceChannelId)
		});
		if (decision.kind === 'leave') await players.leave(guild.id, decision.reason);
	};
}
