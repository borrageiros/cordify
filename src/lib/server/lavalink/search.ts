import { AppError } from '../errors.ts';
import type { Logger } from '../logger.ts';
import type { SearchResult } from '../player/audio-provider.ts';
import { SEARCH_SOURCES } from './search-sources.ts';
import type { Track } from '#lib/types/player.ts';

/** One Lavalink load: `track`, `playlist` and `search` carry tracks; `empty` and `error` do not. */
export interface LoadResponse {
	readonly loadType: 'track' | 'playlist' | 'search' | 'empty' | 'error';
	readonly tracks: readonly Track[];
	readonly playlistName: string | null;
}

export type SearchSourceEntry = (typeof SEARCH_SOURCES)[number];

/** Loads a link (no source) or searches text in one source. */
export type LoadFn = (query: string, source: SearchSourceEntry | null) => Promise<LoadResponse>;

/** Whether `query` is a link to load directly instead of text to search. */
export function isLink(query: string): boolean {
	return URL.canParse(query) && /^https?:/i.test(query);
}

/** Keeps every track: text searches list all their results, and callers pick from them. */
function toResult(response: LoadResponse): SearchResult {
	const playlistName = response.loadType === 'playlist' ? (response.playlistName ?? '') : null;
	return { tracks: response.tracks, playlistName };
}

/**
 * Loads a link, or searches text in each source of `SEARCH_SOURCES` that the node supports,
 * in order, until one returns results. A failing source is logged and the next one is tried.
 * @param supportedSources source managers of the node that will run the searches.
 * @throws {AppError} `NO_NODE_AVAILABLE` if every attempt failed (as opposed to finding nothing).
 */
export async function searchWithFallback(
	query: string,
	supportedSources: readonly string[],
	load: LoadFn,
	log: Logger
): Promise<SearchResult> {
	const attempts: (SearchSourceEntry | null)[] = isLink(query)
		? [null]
		: SEARCH_SOURCES.filter((source) => supportedSources.includes(source.name));

	let answered = false;
	for (const source of attempts) {
		try {
			const response = await load(query, source);
			if (response.loadType === 'error') throw new Error('load failed');
			answered = true;
			if (response.tracks.length > 0) return toResult(response);
		} catch (error) {
			log.warn('search source failed', { source: source?.name ?? 'link', error });
		}
	}

	if (!answered && attempts.length > 0) {
		throw new AppError('NO_NODE_AVAILABLE', 'every search attempt failed');
	}
	return { tracks: [], playlistName: null };
}
