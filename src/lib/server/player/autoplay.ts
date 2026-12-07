/**
 * What the player needs to keep playing when its queue runs out. Implemented on top of the
 * recommendations, which this domain does not know about.
 */
import type { Track } from '#lib/types/player.ts';

export interface AutoplaySource {
	isEnabled(guildId: string): boolean;
	setEnabled(guildId: string, enabled: boolean): void;
	/**
	 * Tracks to play after `previous`, the track that just ended the queue. May be empty.
	 * Implementations should not throw; the player treats a failure as no tracks.
	 */
	next(guildId: string, previous: Track): Promise<readonly Track[]>;
}

/** For players without autoplay, such as in tests: always off, never suggests anything. */
export const NO_AUTOPLAY: AutoplaySource = {
	isEnabled: () => false,
	setEnabled: () => undefined,
	next: () => Promise.resolve([])
};
