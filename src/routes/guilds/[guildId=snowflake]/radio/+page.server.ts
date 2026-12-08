import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getBot } from '#lib/server/bot/bots.ts';
import { getTrackCatalog } from '#lib/server/catalog/catalog.ts';
import { resolveTrackRef } from '#lib/server/library/library-actions.ts';
import { logger } from '#lib/server/logger.ts';
import type { Station } from '#lib/server/recommendations/radio.ts';
import { toWebError } from '#lib/server/web/error-response.ts';
import { radioRequestOf } from '#lib/server/web/radio-request.ts';
import type { WebError } from '#lib/types/errors.ts';
import type { Track } from '#lib/types/player.ts';
import { RADIO_PARAMS, type RadioTracks } from '#lib/types/radio.ts';

/**
 * A song's or an artist's radio. The song is resolved right away, so the header shows at once;
 * the radio itself takes a few node lookups, so it is streamed in.
 */
export const load: PageServerLoad = async ({ params, parent, url }) => {
	// The layout checks access; waiting for it keeps this data behind the same check.
	await parent();
	const request = radioRequestOf(url.searchParams);
	if (request === null) error(404, 'Not found');
	const { guildId } = params;
	const { radio, players } = getBot();
	const catalog = getTrackCatalog();

	if (request.kind === 'artist') {
		const station = radio.ofArtist(guildId, request.name);
		return { kind: request.kind, name: request.name, radio: tracksOf(station) };
	}
	const seed = trackOf(() =>
		resolveTrackRef(
			{ catalog, queueOf: (id) => players.find(id)?.snapshot() },
			guildId,
			request.ref
		)
	);
	if ('error' in seed) {
		return { kind: request.kind, name: null, radio: Promise.resolve(seed) };
	}
	// Queue entries leave the queue; the catalog id keeps the link working for hours.
	if ('entryId' in request.ref) {
		const { id } = catalog.issue(seed.track);
		redirect(307, `${url.pathname}?${RADIO_PARAMS.track}=${encodeURIComponent(id)}`);
	}
	const station = radio.around(guildId, 'track', seed.track);
	return { kind: request.kind, name: seed.track.title, radio: tracksOf(station) };

	/** The seed song, or the error to show instead: it expired or left the queue. */
	function trackOf(find: () => Track): { track: Track } | { error: WebError } {
		try {
			return { track: find() };
		} catch (caught) {
			return { error: toWebError(caught, logger, { guildId }) };
		}
	}

	/** The station's tracks with catalog ids, or the error to show instead. */
	function tracksOf(pending: Promise<Station>): Promise<RadioTracks> {
		return pending.then(
			(found): RadioTracks => ({ tracks: catalog.issueAll(found.tracks) }),
			(caught: unknown): RadioTracks => ({ error: toWebError(caught, logger, { guildId }) })
		);
	}
};
