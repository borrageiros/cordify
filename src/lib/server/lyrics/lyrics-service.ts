/**
 * Finds the lyrics of a track: first by its exact signature, then by a search whose results
 * must last about as long as the track, so a different song with the same name is not shown.
 * Remembers what it found (not-found included) for the most recent tracks.
 */
import type { LrclibRecord, LyricsSource } from './lrclib-client.ts';
import { parseLrc } from './lrc.ts';
import { lyricsQuery } from './lyrics-query.ts';
import type { Lyrics } from '#lib/types/lyrics.ts';
import type { Track } from '#lib/types/player.ts';
import { trackKey } from '#lib/utils/track-key.ts';

const MS_PER_SECOND = 1000;
/** How far a search result's length may be from the track's and still be the same song. */
export const DURATION_TOLERANCE_SECONDS = 3;
/** Tracks whose lyrics are remembered. The oldest one is forgotten first. */
export const LYRICS_CACHE_SIZE = 500;
const NOT_FOUND: Lyrics = { kind: 'notFound' };

export class LyricsService {
	readonly #cache = new Map<string, Lyrics>();
	/** Lookups in progress, so a page and a command asking at once share one. */
	readonly #pending = new Map<string, Promise<Lyrics>>();

	constructor(private readonly source: LyricsSource) {}

	/**
	 * The lyrics of `track`. Streams have none.
	 * @throws {AppError} `LYRICS_UNAVAILABLE` when LRCLIB fails; nothing is remembered then.
	 */
	find(track: Track): Promise<Lyrics> {
		if (track.isStream) return Promise.resolve(NOT_FOUND);
		const key = trackKey(track);
		const cached = this.#cache.get(key);
		if (cached !== undefined) return Promise.resolve(cached);
		const pending = this.#pending.get(key);
		if (pending !== undefined) return pending;

		const lookup = this.#lookUp(track)
			.then((lyrics) => {
				this.#remember(key, lyrics);
				return lyrics;
			})
			.finally(() => this.#pending.delete(key));
		this.#pending.set(key, lookup);
		return lookup;
	}

	async #lookUp(track: Track): Promise<Lyrics> {
		const query = lyricsQuery(track);
		const durationSeconds = Math.round(track.durationMs / MS_PER_SECOND);
		const exact = await this.source.get({ ...query, durationSeconds });
		const exactLyrics = exact === null ? NOT_FOUND : toLyrics(exact);
		if (exactLyrics !== NOT_FOUND) return exactLyrics;

		const results = await this.source.search(`${query.artistName} ${query.trackName}`);
		const close = results.filter(
			(record) => Math.abs(record.duration - durationSeconds) <= DURATION_TOLERANCE_SECONDS
		);
		const best = close.find((record) => record.syncedLyrics !== null) ?? close[0];
		return best === undefined ? NOT_FOUND : toLyrics(best);
	}

	#remember(key: string, lyrics: Lyrics): void {
		this.#cache.set(key, lyrics);
		if (this.#cache.size <= LYRICS_CACHE_SIZE) return;
		const oldest = this.#cache.keys().next();
		if (oldest.done !== true) this.#cache.delete(oldest.value);
	}
}

function toLyrics(record: LrclibRecord): Lyrics {
	if (record.instrumental) return { kind: 'instrumental' };
	const synced = record.syncedLyrics === null ? [] : parseLrc(record.syncedLyrics);
	if (synced.length > 0) return { kind: 'synced', lines: synced };
	const plain = record.plainLyrics?.split(/\r?\n/).map((line) => line.trim()) ?? [];
	return plain.some((line) => line !== '') ? { kind: 'plain', lines: plain } : NOT_FOUND;
}
