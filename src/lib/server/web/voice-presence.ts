import type { GuildSummary, VoicePresence } from '#lib/types/user.ts';

/**
 * Where the user is connected right now: the first of `guilds` where `channelNameOf` finds
 * them in a voice channel. Discord allows one voice connection per user, so there is at most one.
 */
export function findVoicePresence<G extends GuildSummary>(
	guilds: readonly G[],
	channelNameOf: (guildId: string) => string | null
): VoicePresence<G> | null {
	for (const guild of guilds) {
		const channelName = channelNameOf(guild.id);
		if (channelName !== null) return { guild, channelName };
	}
	return null;
}
