/**
 * Tracks related to a seed track, from what public nodes can do: Spotify recommendations
 * (LavaSrc's `sprec:`) when the node has Spotify, otherwise the YouTube "mix" playlist of the
 * seed, finding it on YouTube first if it comes from another source.
 */
import type { Logger } from '../logger.ts';
import type { LoadFn } from './search.ts';
import { SEARCH_SOURCES } from './search-sources.ts';
import type { Track } from '#lib/types/player.ts';

const YOUTUBE_SOURCES: ReadonlySet<string> = new Set(['youtube', 'youtubemusic']);
const [YOUTUBE_SEARCH] = SEARCH_SOURCES;

/** YouTube's endless mix playlist that starts from a video. */
export function youtubeMixUrl(videoId: string): string {
	return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&list=RD${encodeURIComponent(videoId)}`;
}

/** LavaSrc's query for Spotify recommendations seeded with one track. */
export function spotifyRecommendationsQuery(trackId: string): string {
	return `sprec:seed_tracks=${trackId}`;
}

/**
 * Tracks related to `seed`, without it. Each strategy that fails is logged and the next one is
 * tried; returns an empty list if none works.
 * @param supportedSources source managers of the node that will run the loads.
 */
export async function findRelated(
	seed: Track,
	supportedSources: readonly string[],
	load: LoadFn,
	log: Logger
): Promise<Track[]> {
	const without = (tracks: readonly Track[]): Track[] =>
		tracks.filter((track) => track.identifier !== seed.identifier);

	if (seed.sourceName === 'spotify' && supportedSources.includes('spotify')) {
		const tracks = await attempt('spotify recommendations', log, () =>
			load(spotifyRecommendationsQuery(seed.identifier), null)
		);
		if (tracks.length > 0) return without(tracks);
	}

	if (!supportedSources.includes(YOUTUBE_SEARCH.name)) return [];
	const videoId = YOUTUBE_SOURCES.has(seed.sourceName)
		? seed.identifier
		: (
				await attempt('youtube lookup', log, () =>
					load(`${seed.author} ${seed.title}`, YOUTUBE_SEARCH)
				)
			)[0]?.identifier;
	if (videoId === undefined) return [];

	const mix = await attempt('youtube mix', log, () => load(youtubeMixUrl(videoId), null));
	return without(mix).filter((track) => track.identifier !== videoId);
}

/** Runs one load; a failure or an error result counts as no tracks. */
async function attempt(
	what: string,
	log: Logger,
	run: () => ReturnType<LoadFn>
): Promise<readonly Track[]> {
	try {
		const response = await run();
		if (response.loadType === 'error') throw new Error('load failed');
		return response.tracks;
	} catch (error) {
		log.warn('related tracks lookup failed', { what, error });
		return [];
	}
}
