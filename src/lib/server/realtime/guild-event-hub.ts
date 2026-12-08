/**
 * Fans player events out to the web clients of each guild. Watches every player the registry
 * creates, so a page opened before the bot joins still gets updates.
 */
import type { Logger } from '../logger.ts';
import type { GuildPlayer } from '../player/guild-player.ts';
import type { PlayerRegistry } from '../player/player-registry.ts';
import type { PlayerSnapshot } from '#lib/types/player.ts';
import type { GuildEvent } from '#lib/types/realtime.ts';

export type GuildEventListener = (event: GuildEvent) => void;

/** Name of a voice channel of a guild, or `null` when it is not known. */
export type VoiceChannelNamer = (guildId: string, channelId: string) => string | null;

export class GuildEventHub {
	readonly #listeners = new Map<string, Set<GuildEventListener>>();

	constructor(
		private readonly registry: PlayerRegistry,
		private readonly log: Logger,
		private readonly channelName: VoiceChannelNamer
	) {
		registry.onCreate((player) => {
			this.#watch(player);
		});
	}

	/**
	 * Sends the guild's events to `listener`, starting right away with its current state.
	 * Returns a function that stops it.
	 */
	subscribe(guildId: string, listener: GuildEventListener): () => void {
		const listeners = this.#listeners.get(guildId) ?? new Set();
		listeners.add(listener);
		this.#listeners.set(guildId, listeners);
		listener(this.#state(guildId, this.registry.get(guildId)?.snapshot() ?? null));

		return () => {
			listeners.delete(listener);
			if (listeners.size === 0) this.#listeners.delete(guildId);
		};
	}

	#watch(player: GuildPlayer): void {
		const { guildId } = player;
		this.#publish(guildId, this.#state(guildId, player.snapshot()));
		player.subscribe((event) => {
			switch (event.kind) {
				case 'stateChanged':
					this.#publish(guildId, this.#state(guildId, event.snapshot));
					break;
				case 'trackFailed':
					this.#publish(guildId, { type: 'trackFailed', title: event.entry.track.title });
					break;
				case 'destroyed':
					this.#publish(guildId, this.#state(guildId, null));
					break;
				case 'tracksAdded': {
					const [first] = event.entries;
					if (first === undefined) break;
					this.#publish(guildId, {
						type: 'tracksAdded',
						requester: first.requester,
						title: first.track.title,
						count: event.entries.length,
						position: event.position
					});
					break;
				}
				case 'trackStarted':
					// The state change that follows already carries the new track.
					break;
			}
		});
	}

	#state(guildId: string, snapshot: PlayerSnapshot | null): GuildEvent {
		return {
			type: 'state',
			snapshot,
			voiceChannelName:
				snapshot === null ? null : this.channelName(guildId, snapshot.voiceChannelId)
		};
	}

	#publish(guildId: string, event: GuildEvent): void {
		for (const listener of this.#listeners.get(guildId) ?? []) {
			try {
				listener(event);
			} catch (error) {
				this.log.warn('guild event listener failed', { guildId, error });
			}
		}
	}
}
