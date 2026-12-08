/**
 * Radios, as Spotify has them: a long list of tracks like one song, or like one artist. They
 * come from the same related tracks as autoplay, so they follow the app's source priority.
 */
import { interleave } from './interleave.ts';
import type { RelatedTracks } from './related-tracks.ts';
import type { Track } from '#lib/types/player.ts';
import type { RadioKind } from '#lib/types/radio.ts';
import { artistName, isByArtist } from '#lib/utils/artist-name.ts';
import { trackKey } from '#lib/utils/track-key.ts';

/** Most tracks in a radio, as in Spotify's. */
export const RADIO_SIZE = 50;
/** Tracks of a song's radio used as extra seeds when the song alone gives too few. */
export const EXTRA_SEEDS = 2;
/** The artist's own tracks in their radio, and how many of them seed it. */
export const ARTIST_TRACKS = 8;
export const ARTIST_SEEDS = 3;
/** One of the artist's own tracks after this many related ones. */
export const ARTIST_TRACK_EVERY = 4;

/**
 * Searches text with the app's source priority.
 * @throws {AppError} `NO_RESULTS` or `NO_NODE_AVAILABLE`.
 */
export type TrackSearch = (guildId: string, query: string) => Promise<readonly Track[]>;

/** A radio: what it is named after, and its tracks. */
export interface Station {
	readonly kind: RadioKind;
	/** The song's title or the artist's name. */
	readonly name: string;
	readonly tracks: readonly Track[];
}

export class RadioBuilder {
	constructor(
		private readonly related: Pick<RelatedTracks, 'get'>,
		private readonly search: TrackSearch
	) {}

	/**
	 * The radio of `seed`, or of its main artist.
	 * @throws {AppError} the errors of `TrackSearch`, for an artist's radio.
	 */
	async around(guildId: string, kind: RadioKind, seed: Track): Promise<Station> {
		if (kind === 'artist') return this.ofArtist(guildId, artistName(seed.author));
		return { kind, name: seed.title, tracks: await this.forTrack(guildId, seed) };
	}

	/**
	 * The radio of the artist `name`.
	 * @throws {AppError} the errors of `TrackSearch`.
	 */
	async ofArtist(guildId: string, name: string): Promise<Station> {
		return { kind: 'artist', name, tracks: await this.forArtist(guildId, name) };
	}

	/**
	 * `seed` first, then tracks like it. When the seed gives too few, the related tracks of a
	 * couple of them fill the rest. Can be only the seed, if the nodes find nothing.
	 */
	async forTrack(guildId: string, seed: Track): Promise<Track[]> {
		const related = await this.related.get(guildId, seed);
		const radio = unique([seed, ...related]);
		if (radio.length >= RADIO_SIZE) return radio.slice(0, RADIO_SIZE);

		const more = await Promise.all(
			spread(related, EXTRA_SEEDS).map((extra) => this.related.get(guildId, extra))
		);
		return unique([...radio, ...interleave(more)]).slice(0, RADIO_SIZE);
	}

	/**
	 * Tracks like the artist's best known ones, with some of theirs in between, starting with
	 * one of theirs. Sources have no artist radios, so the search's top tracks stand in for them.
	 * @throws {AppError} the errors of `TrackSearch`.
	 */
	async forArtist(guildId: string, name: string): Promise<Track[]> {
		const found = (await this.search(guildId, name)).filter((track) => !track.isStream);
		const theirs = found.filter((track) => isByArtist(track.author, name));
		const own = (theirs.length > 0 ? theirs : found).slice(0, ARTIST_TRACKS);
		const lists = await Promise.all(
			own.slice(0, ARTIST_SEEDS).map((seed) => this.related.get(guildId, seed))
		);
		return unique(sprinkle(own, interleave(lists), ARTIST_TRACK_EVERY)).slice(0, RADIO_SIZE);
	}
}

/** `count` tracks spread over `tracks`, so the extra seeds are not all alike. */
function spread(tracks: readonly Track[], count: number): Track[] {
	if (tracks.length <= count) return [...tracks];
	const step = tracks.length / count;
	return Array.from({ length: count }, (_, i) => tracks[Math.floor(i * step)]).filter(
		(track) => track !== undefined
	);
}

/** `own[0]`, then `others` with one more of `own` after every `every` of them. */
function sprinkle(own: readonly Track[], others: readonly Track[], every: number): Track[] {
	const [first, ...rest] = own;
	const mixed: Track[] = first === undefined ? [] : [first];
	others.forEach((track, index) => {
		mixed.push(track);
		const next = (index + 1) % every === 0 ? rest.shift() : undefined;
		if (next !== undefined) mixed.push(next);
	});
	return [...mixed, ...rest];
}

/** The first time each track appears. */
function unique(tracks: readonly Track[]): Track[] {
	const seen = new Set<string>();
	return tracks.filter((track) => {
		const key = trackKey(track);
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
}
