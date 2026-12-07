/** Conversion between `lavalink-client` tracks and the app's `Track`. */
import type { Track as LavalinkTrack, SourceNames, UnresolvedTrack } from 'lavalink-client';
import type { Track } from '#lib/types/player.ts';
import { webUrlOrNull } from '#lib/utils/web-url.ts';

/** Every source name `lavalink-client` knows. Its types reject any other, though nodes may report more. */
const KNOWN_SOURCE_NAMES: readonly SourceNames[] = [
	'youtube',
	'youtubemusic',
	'soundcloud',
	'bandcamp',
	'twitch',
	'deezer',
	'spotify',
	'applemusic',
	'yandexmusic',
	'flowery-tts',
	'vkmusic',
	'tidal',
	'qobuz',
	'pandora',
	'jiosaavn'
];

function isKnownSourceName(name: string): name is SourceNames {
	return KNOWN_SOURCE_NAMES.some((known) => known === name);
}

/**
 * The library only uses the source name to check that a node it moves a player to supports it.
 * Unknown names are reported as `youtube`, the source every public node has.
 */
function toSourceName(name: string): SourceNames {
	return isKnownSourceName(name) ? name : 'youtube';
}

/** Converts a search result track. Returns `undefined` for tracks Lavalink did not resolve. */
export function fromLavalinkTrack(track: LavalinkTrack | UnresolvedTrack): Track | undefined {
	const { encoded, info } = track;
	if (encoded === undefined || encoded === '') return undefined;
	return {
		encoded,
		identifier: info.identifier ?? '',
		title: info.title,
		author: info.author ?? '',
		durationMs: Math.max(Math.round(info.duration ?? 0), 0),
		isStream: info.isStream ?? false,
		// Nodes are public and untrusted: these URLs end up in links and images on the web.
		uri: webUrlOrNull(info.uri),
		artworkUrl: webUrlOrNull(info.artworkUrl),
		sourceName: info.sourceName ?? 'unknown'
	};
}

/**
 * Builds the track `lavalink-client` plays. `playId` travels in `userData`, which Lavalink
 * echoes back in every event about the track, even after moving to another node.
 */
export function toLavalinkTrack(track: Track, playId: number): LavalinkTrack {
	return {
		encoded: track.encoded,
		info: {
			identifier: track.identifier,
			title: track.title,
			author: track.author,
			duration: track.durationMs,
			artworkUrl: track.artworkUrl,
			uri: track.uri ?? '',
			sourceName: toSourceName(track.sourceName),
			isSeekable: !track.isStream,
			isStream: track.isStream,
			isrc: null
		},
		pluginInfo: {},
		userData: { playId }
	};
}

/** Reads the `playId` that `toLavalinkTrack` stored, from a track in a Lavalink event. */
export function playIdOf(track: { userData?: unknown } | null | undefined): number | undefined {
	const userData = track?.userData;
	if (typeof userData !== 'object' || userData === null || !('playId' in userData))
		return undefined;
	return typeof userData.playId === 'number' ? userData.playId : undefined;
}
