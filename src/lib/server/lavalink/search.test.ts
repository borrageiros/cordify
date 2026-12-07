import { describe, expect, it, vi } from 'vitest';
import { createLogger } from '../logger.ts';
import { track } from '../player/test-helpers.ts';
import { isLink, searchWithFallback, type LoadFn, type LoadResponse } from './search.ts';

const silentLogger = createLogger('error', () => undefined);
const ALL_SOURCES = ['youtube', 'spotify', 'tidal', 'deezer', 'soundcloud'];

const found = (...titles: string[]): LoadResponse => ({
	loadType: 'search',
	tracks: titles.map((title) => track(title)),
	playlistName: null
});
const empty: LoadResponse = { loadType: 'empty', tracks: [], playlistName: null };

describe('isLink', () => {
	it('detects http links only', () => {
		expect(isLink('https://youtu.be/abc')).toBe(true);
		expect(isLink('never gonna give you up')).toBe(false);
		expect(isLink('ytsearch:song')).toBe(false);
	});
});

describe('searchWithFallback', () => {
	it('returns every result of the first source that finds something', async () => {
		const load = vi.fn<LoadFn>((_query, source) =>
			Promise.resolve(source?.name === 'spotify' ? found('a', 'b') : empty)
		);

		const result = await searchWithFallback('song', ALL_SOURCES, load, silentLogger);

		expect(result.tracks.map((t) => t.title)).toEqual(['a', 'b']);
		expect(load.mock.calls.map(([, source]) => source?.name)).toEqual(['youtube', 'spotify']);
	});

	it('skips sources the node does not support', async () => {
		const load = vi.fn<LoadFn>(() => Promise.resolve(found('a')));
		await searchWithFallback('song', ['soundcloud'], load, silentLogger);
		expect(load.mock.calls.map(([, source]) => source?.name)).toEqual(['soundcloud']);
	});

	it('tries the next source when one fails', async () => {
		const load = vi.fn<LoadFn>((_query, source) =>
			source?.name === 'youtube'
				? Promise.reject(new Error('blocked'))
				: Promise.resolve(found('a'))
		);
		const result = await searchWithFallback('song', ALL_SOURCES, load, silentLogger);
		expect(result.tracks).toHaveLength(1);
	});

	it('loads links directly and keeps whole playlists', async () => {
		const load = vi.fn<LoadFn>(() =>
			Promise.resolve({
				loadType: 'playlist',
				tracks: [track('a'), track('b')],
				playlistName: 'Mix'
			})
		);

		const result = await searchWithFallback(
			'https://example.com/list',
			ALL_SOURCES,
			load,
			silentLogger
		);

		expect(load).toHaveBeenCalledWith('https://example.com/list', null);
		expect(result).toMatchObject({ playlistName: 'Mix', tracks: [{ title: 'a' }, { title: 'b' }] });
	});

	it('returns no tracks when every source answered with nothing', async () => {
		const result = await searchWithFallback(
			'song',
			ALL_SOURCES,
			() => Promise.resolve(empty),
			silentLogger
		);
		expect(result.tracks).toEqual([]);
	});

	it('fails with NO_NODE_AVAILABLE when every source failed', async () => {
		const load: LoadFn = () => Promise.reject(new Error('down'));
		await expect(searchWithFallback('song', ALL_SOURCES, load, silentLogger)).rejects.toMatchObject(
			{
				code: 'NO_NODE_AVAILABLE'
			}
		);
	});
});
