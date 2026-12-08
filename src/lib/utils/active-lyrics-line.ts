import type { LyricsLine } from '#lib/types/lyrics.ts';

/**
 * Index of the line being sung at `positionMs`: the last one that has started. `-1` before the
 * first line. `lines` must be sorted by time, as the server sends them.
 */
export function activeLyricsLine(lines: readonly LyricsLine[], positionMs: number): number {
	let low = 0;
	let high = lines.length - 1;
	let found = -1;
	while (low <= high) {
		const middle = Math.floor((low + high) / 2);
		const line = lines[middle];
		if (line !== undefined && line.timeMs <= positionMs) {
			found = middle;
			low = middle + 1;
		} else {
			high = middle - 1;
		}
	}
	return found;
}
