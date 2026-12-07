import { describe, expect, it, vi } from 'vitest';
import { createLogger } from '../logger.ts';
import { track } from '../player/test-helpers.ts';
import { findRelated, spotifyRecommendationsQuery, youtubeMixUrl } from './related.ts';
import type { LoadFn, LoadResponse } from './search.ts';

const silentLogger = createLogger('error', () => undefined);
const ALL = ['youtube', 'spotify'];

const response = (
	tracks: ReturnType<typeof track>[],
	loadType: LoadResponse['loadType'] = 'playlist'
): LoadResponse => ({
	loadType,
	tracks,
	playlistName: null
});

describe('findRelated', () => {
	it("loads a YouTube track's mix, without the seed", async () => {
		const seed = track('seed', { identifier: 'abc' });
		const load = vi.fn<LoadFn>(() => Promise.resolve(response([seed, track('a'), track('b')])));

		const related = await findRelated(seed, ALL, load, silentLogger);

		expect(load).toHaveBeenCalledWith(youtubeMixUrl('abc'), null);
		expect(related.map((t) => t.title)).toEqual(['a', 'b']);
	});

	it('uses Spotify recommendations for Spotify tracks when the node has Spotify', async () => {
		const seed = track('seed', { sourceName: 'spotify', identifier: 'sp1' });
		const load = vi.fn<LoadFn>(() => Promise.resolve(response([track('rec')])));

		const related = await findRelated(seed, ALL, load, silentLogger);

		expect(load).toHaveBeenCalledWith(spotifyRecommendationsQuery('sp1'), null);
		expect(related.map((t) => t.title)).toEqual(['rec']);
	});

	it('finds other tracks on YouTube first, then loads that mix', async () => {
		const seed = track('Song', { sourceName: 'deezer', author: 'Band' });
		const load = vi.fn<LoadFn>((query) =>
			Promise.resolve(
				query === 'Band Song'
					? response([track('found', { identifier: 'yt1' })], 'search')
					: response([track('found', { identifier: 'yt1' }), track('mixed')])
			)
		);

		const related = await findRelated(seed, ALL, load, silentLogger);

		expect(load).toHaveBeenLastCalledWith(youtubeMixUrl('yt1'), null);
		expect(related.map((t) => t.title)).toEqual(['mixed']);
	});

	it('falls back to the mix when Spotify recommendations fail', async () => {
		const seed = track('Song', { sourceName: 'spotify', identifier: 'sp1' });
		const load = vi.fn<LoadFn>((query) =>
			query.startsWith('sprec:')
				? Promise.reject(new Error('no lavasrc'))
				: Promise.resolve(response([track('x', { identifier: 'yt1' }), track('mixed')]))
		);

		expect((await findRelated(seed, ALL, load, silentLogger)).map((t) => t.title)).toEqual([
			'mixed'
		]);
	});

	it('returns nothing when the node cannot search YouTube', async () => {
		const seed = track('seed', { sourceName: 'soundcloud' });
		const load = vi.fn<LoadFn>(() => Promise.resolve(response([])));

		expect(await findRelated(seed, ['soundcloud'], load, silentLogger)).toEqual([]);
	});
});
