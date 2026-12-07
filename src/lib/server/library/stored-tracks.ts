import { z } from 'zod';
import { parseStoredTrack } from '../db/track-store.ts';
import type { Logger } from '../logger.ts';
import type { Track } from '#lib/types/player.ts';

const dataRowSchema = z.object({ data: z.string() });

/** Reads the `data` column of track rows, skipping (and logging) rows that no longer parse. */
export function readTracks(rows: readonly unknown[], log: Logger, what: string): Track[] {
	const tracks: Track[] = [];
	for (const row of rows) {
		const track = parseStoredTrack(dataRowSchema.parse(row).data);
		if (track === undefined) log.warn('skipped unreadable track', { in: what });
		else tracks.push(track);
	}
	return tracks;
}
