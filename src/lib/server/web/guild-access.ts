/**
 * Access to a guild's pages and endpoints from the web. The session decides membership
 * (from the user's OAuth guild list) and the gateway cache decides voice channels.
 */
import type { Guild } from 'discord.js';
import type { GuildVoiceView } from '../access/voice-access.ts';
import { getAuth } from '../auth/auth.ts';
import type { Session } from '../auth/session-store.ts';
import { getBot } from '../bot/bots.ts';
import { guildVoiceView } from '../discord/voice-view.ts';
import { AppError } from '../errors.ts';

export interface GuildAccess {
	readonly session: Session;
	readonly guild: Guild;
	readonly voice: GuildVoiceView;
}

/**
 * The guild, if the signed-in user is a member and the bot is in it.
 * @throws {AppError} `NOT_SIGNED_IN` without a session; `NOT_IN_GUILD` otherwise. A guild without
 * the bot is reported the same way, so the web does not reveal which guilds the bot is in.
 */
export async function requireGuildAccess(
	session: Session | null,
	guildId: string
): Promise<GuildAccess> {
	if (session === null) throw new AppError('NOT_SIGNED_IN', 'no session');

	const userGuildIds = await getAuth().guildIds(session);
	const guild = getBot().client.guilds.cache.get(guildId);
	if (guild === undefined || !userGuildIds.has(guildId)) {
		throw new AppError('NOT_IN_GUILD', 'user or bot not in guild');
	}

	const cache = guildVoiceView(guild);
	return {
		session,
		guild,
		voice: { isMember: () => true, voiceChannelOf: (userId) => cache.voiceChannelOf(userId) }
	};
}
