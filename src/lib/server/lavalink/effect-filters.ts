/** Turns the app's effects into Lavalink's `timescale` filter: speed and pitch. */
import type { TimescaleFilter } from 'lavalink-client';
import { NORMAL_PERCENT, type Effects } from '#lib/types/effects.ts';

/** Name of the filter in the list a node reports as enabled (`/v4/info`). */
export const TIMESCALE_FILTER = 'timescale';

/** Lavalink filter data for `effects`. Neutral values turn the filter off. */
export function toLavalinkFilters(effects: Effects): { timescale: TimescaleFilter } {
	return {
		timescale: {
			speed: effects.speed / NORMAL_PERCENT,
			pitch: effects.pitch / NORMAL_PERCENT,
			rate: 1
		}
	};
}

/** The node filters `effects` needs; the neutral ones need none, so they work everywhere. */
export function requiredFilters(effects: Effects): string[] {
	return effects.speed === NORMAL_PERCENT && effects.pitch === NORMAL_PERCENT
		? []
		: [TIMESCALE_FILTER];
}
