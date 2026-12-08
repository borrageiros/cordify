import type { Logger } from '../logger.ts';
import { GuildPlayer, type GuildPlayerOptions } from './guild-player.ts';

/** Holds the one player of each guild. Destroying a player removes it, and its queue is gone. */
export type PlayerCreatedListener = (player: GuildPlayer) => void;

export class PlayerRegistry {
	readonly #players = new Map<string, GuildPlayer>();
	readonly #createdListeners = new Set<PlayerCreatedListener>();

	constructor(private readonly log: Logger) {}

	/** Calls `listener` with every player created from now on. Returns a function that stops it. */
	onCreate(listener: PlayerCreatedListener): () => void {
		this.#createdListeners.add(listener);
		return () => this.#createdListeners.delete(listener);
	}

	get(guildId: string): GuildPlayer | undefined {
		return this.#players.get(guildId);
	}

	/** Every player there is now. */
	all(): GuildPlayer[] {
		return [...this.#players.values()];
	}

	/**
	 * Creates the player of a guild.
	 * @throws {Error} if the guild already has one: destroy it first.
	 */
	create(options: Omit<GuildPlayerOptions, 'logger'>): GuildPlayer {
		if (this.#players.has(options.guildId)) {
			throw new Error(`guild ${options.guildId} already has a player`);
		}
		const player = new GuildPlayer({ ...options, logger: this.log });
		this.#players.set(options.guildId, player);
		this.log.info('player created', { guildId: options.guildId });
		for (const listener of this.#createdListeners) listener(player);
		return player;
	}

	/** Destroys the player of a guild, if any, and forgets it. */
	async destroy(guildId: string): Promise<void> {
		const player = this.#players.get(guildId);
		if (player === undefined) return;
		this.#players.delete(guildId);
		try {
			await player.destroy();
		} finally {
			this.log.info('player destroyed', { guildId });
		}
	}

	/** Destroys every player. Used on shutdown. */
	async destroyAll(): Promise<void> {
		const results = await Promise.allSettled(
			[...this.#players.keys()].map((id) => this.destroy(id))
		);
		for (const result of results) {
			if (result.status === 'rejected') {
				this.log.error('failed to destroy player', { error: result.reason });
			}
		}
	}
}
