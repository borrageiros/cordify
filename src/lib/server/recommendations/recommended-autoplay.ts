import type { AutoplaySource } from '../player/autoplay.ts';
import type { GuildSettingsRepository } from '../settings/guild-settings-repository.ts';
import type { Recommender } from './recommender.ts';
import type { Track } from '#lib/types/player.ts';

/** Tracks autoplay queues at a time; more are fetched when they run out. */
export const AUTOPLAY_BATCH_SIZE = 5;

/** Autoplay on top of the recommendations, switched per guild in its settings. */
export class RecommendedAutoplay implements AutoplaySource {
	constructor(
		private readonly settings: GuildSettingsRepository,
		private readonly recommender: Recommender
	) {}

	isEnabled(guildId: string): boolean {
		return this.settings.autoplay(guildId);
	}

	setEnabled(guildId: string, enabled: boolean): void {
		this.settings.setAutoplay(guildId, enabled);
	}

	next(guildId: string, previous: Track): Promise<readonly Track[]> {
		return this.recommender.after(guildId, previous, AUTOPLAY_BATCH_SIZE);
	}
}
