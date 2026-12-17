import { describe, expect, it, vi } from 'vitest';
import { createLogger } from '../logger.ts';
import { track } from '../player/test-helpers.ts';
import { AppError } from '../errors.ts';
import {
	isLink,
	searchOnNodes,
	searchWithFallback,
	type LoadFn,
	type LoadResponse
} from './search.ts';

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

	it('tries the next source when one answers with an error', async () => {
		const load = vi.fn<LoadFn>((_query, source) =>
			Promise.resolve(
				source?.name === 'youtube'
					? { loadType: 'error', tracks: [], playlistName: null }
					: found('a')
			)
		);
		const result = await searchWithFallback('song', ALL_SOURCES, load, silentLogger);
		expect(result.tracks).toHaveLength(1);
	});

	it('gives up on the node at once when it does not answer', async () => {
		const load = vi.fn<LoadFn>(() => Promise.reject(new Error('timeout')));
		await expect(searchWithFallback('song', ALL_SOURCES, load, silentLogger)).rejects.toMatchObject(
			{
				code: 'NO_NODE_AVAILABLE'
			}
		);
		expect(load).toHaveBeenCalledOnce();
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
		const load: LoadFn = () =>
			Promise.resolve({ loadType: 'error', tracks: [], playlistName: null });
		await expect(searchWithFallback('song', ALL_SOURCES, load, silentLogger)).rejects.toMatchObject(
			{
				code: 'NO_NODE_AVAILABLE'
			}
		);
	});
});

describe('searchOnNodes', () => {
	const nodes = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
	const result = { tracks: [track('song')], playlistName: null };
	const nodeDown = new AppError('NO_NODE_AVAILABLE', 'down');

	it('tries the next node when one cannot search', async () => {
		const searchOn = vi.fn((node: { id: string }) =>
			node.id === 'a' ? Promise.reject(nodeDown) : Promise.resolve(result)
		);
		await expect(searchOnNodes(nodes, searchOn, silentLogger)).resolves.toBe(result);
		expect(searchOn.mock.calls.map(([node]) => node.id)).toEqual(['a', 'b']);
	});

	it('stops at the first node that answers, even with no results', async () => {
		const searchOn = vi.fn(() => Promise.resolve({ tracks: [], playlistName: null }));
		await searchOnNodes(nodes, searchOn, silentLogger);
		expect(searchOn).toHaveBeenCalledOnce();
	});

	it('fails with NO_NODE_AVAILABLE when no node answers, or there are none', async () => {
		await expect(searchOnNodes(nodes, () => Promise.reject(nodeDown), silentLogger)).rejects.toBe(
			nodeDown
		);
		await expect(
			searchOnNodes([], () => Promise.resolve(result), silentLogger)
		).rejects.toMatchObject({ code: 'NO_NODE_AVAILABLE' });
	});

	it('does not hide other errors', async () => {
		const searchOn = vi.fn(() => Promise.reject(new Error('bug')));
		await expect(searchOnNodes(nodes, searchOn, silentLogger)).rejects.toThrow('bug');
		expect(searchOn).toHaveBeenCalledOnce();
	});
});
