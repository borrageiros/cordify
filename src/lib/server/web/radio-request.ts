/** Reads which radio a guild's radio page shows from its query string. */
import { MAX_QUERY_LENGTH } from '#lib/types/player-actions.ts';
import { trackRefSchema, type TrackRef } from '#lib/types/library.ts';
import { RADIO_PARAMS } from '#lib/types/radio.ts';

export type RadioRequest =
	| { readonly kind: 'track'; readonly ref: TrackRef }
	| { readonly kind: 'artist'; readonly name: string };

/** The radio named by `params`, or `null` when they name none, or more than one, validly. */
export function radioRequestOf(params: URLSearchParams): RadioRequest | null {
	const catalogId = params.get(RADIO_PARAMS.track);
	const entryId = params.get(RADIO_PARAMS.entry);
	const artist = params.get(RADIO_PARAMS.artist)?.trim() ?? null;
	const given = [catalogId, entryId, artist].filter((value) => value !== null);
	if (given.length !== 1) return null;

	if (artist !== null) {
		return artist === '' || artist.length > MAX_QUERY_LENGTH
			? null
			: { kind: 'artist', name: artist };
	}
	const ref = trackRefSchema.safeParse(catalogId === null ? { entryId } : { catalogId });
	return ref.success ? { kind: 'track', ref: ref.data } : null;
}
