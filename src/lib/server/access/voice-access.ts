/**
 * Who may control a guild's player. Used by every interface (Discord and web), so the rule
 * lives in one place: be a member of the guild, be in one of its voice channels, and, if the
 * bot is already in a channel there, be in that same channel.
 */
import { AppError } from '../errors.ts';

/** What the access rules need to know about a guild's members and voice channels. */
export interface GuildVoiceView {
	isMember(userId: string): boolean;
	/** The voice channel the user is in, or `null`. */
	voiceChannelOf(userId: string): string | null;
}

/**
 * Checks that `userId` may control the player and returns the voice channel to use.
 * @param botChannelId the channel the bot's player is in, or `null` if the guild has no player.
 * @throws {AppError} `NOT_IN_GUILD`, `NOT_IN_VOICE_CHANNEL` or `NOT_IN_SAME_VOICE_CHANNEL`.
 */
export function requireVoiceAccess(
	view: GuildVoiceView,
	userId: string,
	botChannelId: string | null
): string {
	if (!view.isMember(userId)) throw new AppError('NOT_IN_GUILD', 'user is not a guild member');

	const userChannelId = view.voiceChannelOf(userId);
	if (userChannelId === null) {
		throw new AppError('NOT_IN_VOICE_CHANNEL', 'user is not in a voice channel');
	}
	if (botChannelId !== null && botChannelId !== userChannelId) {
		throw new AppError('NOT_IN_SAME_VOICE_CHANNEL', 'user is in another voice channel');
	}
	return userChannelId;
}
