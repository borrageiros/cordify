/**
 * Parses LRC, the format of LRCLIB's synced lyrics: each line starts with one or more
 * `[mm:ss.xx]` times. Other tags, such as `[ar:Artist]`, are metadata and are skipped.
 */
import type { LyricsLine } from '#lib/types/lyrics.ts';

const TIME_TAG = /^\[(\d+):(\d{1,2})(?:[.:](\d{1,3}))?\]/;
const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
/** Fractions are hundredths in most files, but may have one to three digits. */
const FRACTION_DIGITS = 3;

/** The timed lines of an LRC text, sorted by time. A line with several times appears for each. */
export function parseLrc(lrc: string): LyricsLine[] {
	const lines: LyricsLine[] = [];
	for (const raw of lrc.split(/\r?\n/)) {
		let rest = raw.trim();
		const times: number[] = [];
		let match = TIME_TAG.exec(rest);
		while (match !== null) {
			const [tag, minutes = '0', seconds = '0', fraction = ''] = match;
			times.push(
				(Number(minutes) * SECONDS_PER_MINUTE + Number(seconds)) * MS_PER_SECOND +
					Number(fraction.padEnd(FRACTION_DIGITS, '0'))
			);
			rest = rest.slice(tag.length);
			match = TIME_TAG.exec(rest);
		}
		const text = rest.trim();
		for (const timeMs of times) lines.push({ timeMs, text });
	}
	return lines.sort((a, b) => a.timeMs - b.timeMs);
}
