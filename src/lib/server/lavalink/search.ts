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
 * in order, until one returns results. A source that answers with an error is logged and the
 * next one is tried. A load that throws means the node itself did not answer (timeout, network),
 * so its other sources are not tried.
 * @param supportedSources source managers of the node that will run the searches.
 * @throws {AppError} `NO_NODE_AVAILABLE` if the node did not answer or every source failed (as
 * opposed to finding nothing).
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
		let response: LoadResponse;
		try {
			response = await load(query, source);
		} catch (cause) {
			throw new AppError('NO_NODE_AVAILABLE', 'the node did not answer the search', { cause });
		}
		if (response.loadType === 'error') {
			log.warn('search source failed', { source: source?.name ?? 'link' });
			continue;
		}
		answered = true;
		if (response.tracks.length > 0) return toResult(response);
	}

	if (!answered && attempts.length > 0) {
		throw new AppError('NO_NODE_AVAILABLE', 'every search attempt failed');
	}
	return { tracks: [], playlistName: null };
}

/**
 * Runs `searchOn` on each node in order until one answers, so a node that is down or cannot
 * search does not stop the search. A node that answers with no results ends it: another would
 * most likely find nothing either.
 * @throws {AppError} `NO_NODE_AVAILABLE` when there are no nodes or none answered, and any other
 * error of `searchOn` as it is.
 */
export async function searchOnNodes<N extends { readonly id: string }>(
	nodes: readonly N[],
	searchOn: (node: N) => Promise<SearchResult>,
	log: Logger
): Promise<SearchResult> {
	let lastError: unknown = new AppError('NO_NODE_AVAILABLE', 'no connected node');
	for (const node of nodes) {
		try {
			return await searchOn(node);
		} catch (error) {
			if (!(error instanceof AppError) || error.code !== 'NO_NODE_AVAILABLE') throw error;
			if (node !== nodes.at(-1))
				log.warn('search failed on node, trying another', { node: node.id, error });
			lastError = error;
		}
	}
	throw lastError;
}
