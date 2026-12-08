import type { Client, Guild } from 'discord.js';
import type { GuildVoiceView } from '../access/voice-access.ts';

/**
 * The access view of a guild from the Discord gateway cache. Voice states are always cached
 * (GuildVoiceStates intent); members are only partly, so being in a voice channel also counts.
 */
export function guildVoiceView(guild: Guild): GuildVoiceView {
	return {
		isMember: (userId) => guild.members.cache.has(userId) || guild.voiceStates.cache.has(userId),
		voiceChannelOf: (userId) => guild.voiceStates.cache.get(userId)?.channelId ?? null
	};
}

/** Members in `channelId` who are not bots. Members missing from the cache count as people. */
export function humansInChannel(guild: Guild, channelId: string): number {
	return guild.voiceStates.cache.filter(
		(state) => state.channelId === channelId && state.member?.user.bot !== true
	).size;
}

/** Name of the voice channel `userId` is in, in a guild the bot is in, or `null`. */
export function voiceChannelNameOf(client: Client, guildId: string, userId: string): string | null {
	const channelId =
		client.guilds.cache.get(guildId)?.voiceStates.cache.get(userId)?.channelId ?? null;
	return channelId === null ? null : channelName(client, guildId, channelId);
}

/** Name of a channel of a guild the bot is in, from the gateway cache, or `null`. */
export function channelName(client: Client, guildId: string, channelId: string): string | null {
	return client.guilds.cache.get(guildId)?.channels.cache.get(channelId)?.name ?? null;
}
