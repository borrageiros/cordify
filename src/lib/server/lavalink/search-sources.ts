/** A music source that can be searched through Lavalink, with its search prefix. */
export interface SearchSource {
	/** Name of the source manager as reported by `/v4/info` `sourceManagers`. */
	readonly name: string;
	/** Prefix for Lavalink identifiers, as in `ytsearch:query`. */
	readonly prefix: string;
}

/** Search sources in order of preference. Each one is the fallback for the one before it. */
export const SEARCH_SOURCES = [
	{ name: 'youtube', prefix: 'ytsearch' },
	{ name: 'spotify', prefix: 'spsearch' },
	{ name: 'tidal', prefix: 'tdsearch' },
	{ name: 'deezer', prefix: 'dzsearch' },
	{ name: 'soundcloud', prefix: 'scsearch' }
] as const satisfies readonly SearchSource[];

export type SearchSourceName = (typeof SEARCH_SOURCES)[number]['name'];
