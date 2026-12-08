/** Formatting for the statistics pages that `Intl` does not cover. */

const BYTES_PER_MEGABYTE = 1024 * 1024;
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** Memory in whole megabytes (MiB). */
export function toMegabytes(bytes: number): number {
	return Math.round(bytes / BYTES_PER_MEGABYTE);
}

/** A duration split into whole days, hours and minutes, for a translated "3 d 4 h 5 min". */
export function durationParts(durationMs: number): {
	days: number;
	hours: number;
	minutes: number;
} {
	const ms = Math.max(durationMs, 0);
	return {
		days: Math.floor(ms / DAY_MS),
		hours: Math.floor((ms % DAY_MS) / HOUR_MS),
		minutes: Math.floor((ms % HOUR_MS) / MINUTE_MS)
	};
}

/** A duration in whole hours (any number of them) and minutes, for a listening time. */
export function hoursAndMinutes(durationMs: number): { hours: number; minutes: number } {
	const ms = Math.max(durationMs, 0);
	return { hours: Math.floor(ms / HOUR_MS), minutes: Math.floor((ms % HOUR_MS) / MINUTE_MS) };
}
