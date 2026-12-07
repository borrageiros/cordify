import { AppError } from '#lib/server/errors.ts';
import type { GuildPlayer } from '#lib/server/player/guild-player.ts';
import type { QueueEntry } from '#lib/types/player.ts';

/**
 * The upcoming entry at a 1-based position, as `/queue` lists it. Discord users can only type
 * positions; the entry id is looked up here so the player is still addressed by id.
 * @throws {AppError} `QUEUE_ENTRY_NOT_FOUND` when the queue is shorter.
 */
export function upcomingAt(player: GuildPlayer, position: number): QueueEntry {
	const entry = player.snapshot().upcoming[position - 1];
	if (entry === undefined) {
		throw new AppError('QUEUE_ENTRY_NOT_FOUND', 'no entry at that position', {
			params: { position }
		});
	}
	return entry;
}

/** 1-based position of an upcoming entry, or `undefined` if it is no longer queued. */
export function positionOf(player: GuildPlayer, entryId: string): number | undefined {
	const index = player.snapshot().upcoming.findIndex((entry) => entry.entryId === entryId);
	return index === -1 ? undefined : index + 1;
}
