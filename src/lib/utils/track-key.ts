import type { Track } from '#lib/types/player.ts';

/** Identity of a track across searches and nodes: its source and its id there. */
export function trackKey(track: Pick<Track, 'sourceName' | 'identifier'>): string {
	return `${track.sourceName}:${track.identifier}`;
}
