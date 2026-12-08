import type { Track } from '#lib/types/player.ts';

/** Takes one from each list in turn, so no single list dominates. */
export function interleave(lists: readonly (readonly Track[])[]): Track[] {
	const longest = Math.max(0, ...lists.map((list) => list.length));
	const mixed: Track[] = [];
	for (let i = 0; i < longest; i++) {
		for (const list of lists) {
			const track = list[i];
			if (track !== undefined) mixed.push(track);
		}
	}
	return mixed;
}
