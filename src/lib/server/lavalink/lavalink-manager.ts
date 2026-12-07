import { LavalinkManager, type GuildShardPayload } from 'lavalink-client';

export interface LavalinkManagerOptions {
	readonly clientId: string;
	/** Sends a gateway payload (voice state updates) through the guild's shard. */
	readonly sendToShard: (guildId: string, payload: GuildShardPayload) => void;
}

/**
 * Creates the `lavalink-client` manager, configured so that the app's own queue is in charge:
 * the library's queue stays empty, it never skips, retries or destroys players on its own,
 * except moving them to another node when theirs goes down.
 */
export function createLavalinkManager(options: LavalinkManagerOptions): LavalinkManager {
	return new LavalinkManager({
		nodes: [],
		sendToShard: options.sendToShard,
		client: { id: options.clientId },
		autoSkip: false,
		autoSkipOnResolveError: false,
		autoMove: true,
		catchLifeCycleRejections: true,
		playerOptions: {
			defaultSearchPlatform: 'ytsearch',
			onDisconnect: { autoReconnect: false, destroyPlayer: false },
			// A threshold of 0 disables the library destroying players after repeated errors.
			maxErrorsPerTime: { threshold: 0, maxAmount: 0 }
		},
		queueOptions: { maxPreviousTracks: 0 }
	});
}
