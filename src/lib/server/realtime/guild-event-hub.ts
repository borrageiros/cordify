/**
 * Fans player events out to the web clients of each guild. Watches every player the registry
 * creates, so a page opened before the bot joins still gets updates.
 */
import type { Logger } from '../logger.ts';
import type { GuildPlayer } from '../player/guild-player.ts';
import type { PlayerRegistry } from '../player/player-registry.ts';
import type { GuildEvent } from '#lib/types/realtime.ts';

export type GuildEventListener = (event: GuildEvent) => void;

export class GuildEventHub {
	readonly #listeners = new Map<string, Set<GuildEventListener>>();

	constructor(
		private readonly registry: PlayerRegistry,
		private readonly log: Logger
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
		listener({ type: 'state', snapshot: this.registry.get(guildId)?.snapshot() ?? null });

		return () => {
			listeners.delete(listener);
			if (listeners.size === 0) this.#listeners.delete(guildId);
		};
	}

	#watch(player: GuildPlayer): void {
		const { guildId } = player;
		this.#publish(guildId, { type: 'state', snapshot: player.snapshot() });
		player.subscribe((event) => {
			switch (event.kind) {
				case 'stateChanged':
					this.#publish(guildId, { type: 'state', snapshot: event.snapshot });
					break;
				case 'trackFailed':
					this.#publish(guildId, { type: 'trackFailed', title: event.entry.track.title });
					break;
				case 'destroyed':
					this.#publish(guildId, { type: 'state', snapshot: null });
					break;
				case 'trackStarted':
					// The state change that follows already carries the new track.
					break;
			}
		});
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
