/**
 * Writes to the history every track that starts playing in any guild, whether it was asked
 * for from Discord or the web. Watches every player the registry creates.
 */
import type { Logger } from '../logger.ts';
import type { GuildPlayer } from '../player/guild-player.ts';
import type { PlayerRegistry } from '../player/player-registry.ts';
import type { HistoryRepository } from './history-repository.ts';

export class HistoryRecorder {
	constructor(
		registry: PlayerRegistry,
		private readonly history: HistoryRepository,
		private readonly log: Logger,
		private readonly now: () => number = Date.now
	) {
		registry.onCreate((player) => {
			this.#watch(player);
		});
	}

	#watch(player: GuildPlayer): void {
		const { guildId } = player;
		// A looping track restarts the same entry: count it once, not once per repeat.
		let lastEntryId: string | null = null;
		player.subscribe((event) => {
			if (event.kind !== 'trackStarted' || event.entry.entryId === lastEntryId) return;
			lastEntryId = event.entry.entryId;
			try {
				this.history.record(guildId, event.entry, this.now());
			} catch (error) {
				// History is a nice-to-have: playback goes on even if the database fails.
				this.log.error('could not record play', { guildId, error });
			}
		});
	}
}
