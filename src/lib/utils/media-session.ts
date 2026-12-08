/**
 * What the browser's Media Session shows for the bot's track: the title, artist and artwork on
 * the lock screen, the media keys' overlay and the headphones' controls. Pure, so it can be tested.
 */
import type { Track } from '#lib/types/player.ts';

const MS_PER_SECOND = 1000;

/** Metadata for `new MediaMetadata()`. The artwork is listed only when the track has one. */
export function mediaMetadataOf(track: Track): MediaMetadataInit {
	return {
		title: track.title,
		artist: track.author,
		artwork: track.artworkUrl === null ? [] : [{ src: track.artworkUrl }]
	};
}

/**
 * Position for `setPositionState()`, in seconds. The browser advances it by itself while the
 * session is playing, at `playbackRate`. `null` for streams and tracks without a length, which
 * have no position bar.
 */
export function positionStateOf(
	track: Track,
	positionMs: number,
	playbackRate: number
): MediaPositionState | null {
	if (track.isStream || track.durationMs <= 0) return null;
	return {
		duration: track.durationMs / MS_PER_SECOND,
		position: Math.min(positionMs, track.durationMs) / MS_PER_SECOND,
		playbackRate
	};
}

/** The seek position the browser asks for, in whole milliseconds, never negative. */
export function seekPositionMs(seekTimeSeconds: number): number {
	return Math.max(0, Math.round(seekTimeSeconds * MS_PER_SECOND));
}
