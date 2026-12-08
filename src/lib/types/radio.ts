/** Radios of a song or an artist: what the web and the bot share about them. */
import { z } from 'zod';
import type { CatalogTrack } from './catalog.ts';
import type { WebError } from './errors.ts';

/** What a radio is like: one song, or one artist. */
export const RADIO_KINDS = ['track', 'artist'] as const;
export type RadioKind = (typeof RADIO_KINDS)[number];

/**
 * Query parameters of a guild's radio page; exactly one is set. A song is named by its catalog
 * id, or by its queue entry while it is in the queue; an artist by name.
 */
export const RADIO_PARAMS = { track: 'track', entry: 'entry', artist: 'artist' } as const;

export const radioKindSchema = z.enum(RADIO_KINDS);

/** A radio page's tracks, streamed in once found, or why there are none. */
export type RadioTracks =
	{ readonly tracks: readonly CatalogTrack[] } | { readonly error: WebError };
