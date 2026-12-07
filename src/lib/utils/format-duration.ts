/** Formats milliseconds as `m:ss`, or `h:mm:ss` from one hour. */
export function formatDuration(ms: number): string {
	const totalSeconds = Math.max(Math.floor(ms / 1000), 0);
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = String(totalSeconds % 60).padStart(2, '0');
	return hours > 0
		? `${String(hours)}:${String(minutes).padStart(2, '0')}:${seconds}`
		: `${String(minutes)}:${seconds}`;
}
