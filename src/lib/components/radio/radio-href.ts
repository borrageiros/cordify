import { resolve } from '$app/paths';
import type { TrackRef } from '#lib/types/library.ts';
import { RADIO_PARAMS } from '#lib/types/radio.ts';

/** What a radio is made from: a song the server knows, or an artist's name. */
export type RadioSeed = { readonly track: TrackRef } | { readonly artist: string };

/** The guild's radio page for `seed`: the resolved path with its query string. */
export function radioHref(guildId: string, seed: RadioSeed): string {
	const [param, value] =
		'artist' in seed
			? [RADIO_PARAMS.artist, seed.artist]
			: 'catalogId' in seed.track
				? [RADIO_PARAMS.track, seed.track.catalogId]
				: [RADIO_PARAMS.entry, seed.track.entryId];
	const path = resolve('/guilds/[guildId=snowflake]/radio', { guildId });
	return `${path}?${new URLSearchParams({ [param]: value }).toString()}`;
}
