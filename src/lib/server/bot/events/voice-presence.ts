/** When the bot leaves a voice channel on its own. */

export interface PresenceChange {
	readonly botUserId: string;
	/** Channel of the guild's player. */
	readonly botChannelId: string;
	/** User whose voice state changed. */
	readonly userId: string;
	readonly oldChannelId: string | null;
	readonly newChannelId: string | null;
	/** People (not bots) in the bot's channel after the change. */
	readonly humansInBotChannel: number;
}

export type PresenceDecision =
	| { readonly kind: 'stay' }
	| { readonly kind: 'leave'; readonly reason: 'bot disconnected' | 'bot moved' | 'channel empty' };

/**
 * The bot stays while at least one person is in its channel. It also treats being disconnected
 * or moved by someone as leaving, so the queue is cleared in every case.
 */
export function decidePresence(change: PresenceChange): PresenceDecision {
	if (change.userId === change.botUserId) {
		if (change.newChannelId === change.botChannelId) return { kind: 'stay' };
		return {
			kind: 'leave',
			reason: change.newChannelId === null ? 'bot disconnected' : 'bot moved'
		};
	}

	const leftBotChannel =
		change.oldChannelId === change.botChannelId && change.newChannelId !== change.botChannelId;
	if (leftBotChannel && change.humansInBotChannel === 0)
		return { kind: 'leave', reason: 'channel empty' };
	return { kind: 'stay' };
}
