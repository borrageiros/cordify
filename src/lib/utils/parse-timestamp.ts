const TIMESTAMP = /^(?:(?:(\d+):)?([0-5]?\d):)?(\d+)$/;
const SECONDS_ONLY = /^\d+$/;

/**
 * Parses a time typed by a user into milliseconds: `90` (seconds), `1:30` or `1:02:30`.
 * Returns `undefined` when it is not a valid time. Minutes and seconds after a colon must be
 * below 60, so `1:75` is rejected instead of read as 2:15.
 */
export function parseTimestamp(input: string): number | undefined {
	const text = input.trim();
	const match = TIMESTAMP.exec(text);
	if (match === null) return undefined;

	const [, hours = '0', minutes = '0', seconds = '0'] = match;
	if (!SECONDS_ONLY.test(text) && Number(seconds) >= 60) return undefined;
	return ((Number(hours) * 60 + Number(minutes)) * 60 + Number(seconds)) * 1000;
}
