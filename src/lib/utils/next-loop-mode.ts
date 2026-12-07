import { LOOP_MODES, type LoopMode } from '#lib/types/player.ts';

/** The mode a single loop button switches to: off → queue → track → off, like most players. */
export function nextLoopMode(mode: LoopMode): LoopMode {
	const cycle = [LOOP_MODES[0], LOOP_MODES[2], LOOP_MODES[1]] as const satisfies LoopMode[];
	const next = cycle[(cycle.indexOf(mode) + 1) % cycle.length];
	return next ?? 'off';
}
