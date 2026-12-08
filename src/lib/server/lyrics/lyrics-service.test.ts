import { describe, expect, it, vi } from 'vitest';
import type { LrclibRecord, LyricsSource } from './lrclib-client.ts';
import { LYRICS_CACHE_SIZE, LyricsService } from './lyrics-service.ts';
import { AppError } from '../errors.ts';
import { track } from '../player/test-helpers.ts';

function record(overrides: Partial<LrclibRecord> = {}): LrclibRecord {
	return {
		trackName: 'Song',
		artistName: 'Author',
		duration: 180,
		instrumental: false,
		plainLyrics: 'first\nsecond',
		syncedLyrics: '[00:01.00]first\n[00:02.00]second',
		...overrides
	};
}

interface FakeSource {
	readonly source: LyricsSource;
	readonly get: ReturnType<typeof vi.fn<LyricsSource['get']>>;
	readonly search: ReturnType<typeof vi.fn<LyricsSource['search']>>;
}

function fakeSource(
	get: LyricsSource['get'] = () => Promise.resolve(null),
	search: LyricsSource['search'] = () => Promise.resolve([])
): FakeSource {
	const getSpy = vi.fn<LyricsSource['get']>(get);
	const searchSpy = vi.fn<LyricsSource['search']>(search);
	return { source: { get: getSpy, search: searchSpy }, get: getSpy, search: searchSpy };
}

describe('LyricsService', () => {
	it('returns synced lines from the exact match, asking with the length in seconds', async () => {
		const { source, get } = fakeSource(() => Promise.resolve(record()));
		const lyrics = await new LyricsService(source).find(track('Song'));
		expect(lyrics).toEqual({
			kind: 'synced',
			lines: [
				{ timeMs: 1_000, text: 'first' },
				{ timeMs: 2_000, text: 'second' }
			]
		});
		expect(get).toHaveBeenCalledWith({
			trackName: 'Song',
			artistName: 'Author',
			durationSeconds: 180
		});
	});

	it('falls back to plain text, and to instrumental', async () => {
		const plain = fakeSource(() => Promise.resolve(record({ syncedLyrics: null })));
		expect(await new LyricsService(plain.source).find(track('Song'))).toEqual({
			kind: 'plain',
			lines: ['first', 'second']
		});
		const instrumental = fakeSource(() => Promise.resolve(record({ instrumental: true })));
		expect(await new LyricsService(instrumental.source).find(track('Song'))).toEqual({
			kind: 'instrumental'
		});
	});

	it('searches when there is no exact match, keeping only results of about the same length', async () => {
		const { source } = fakeSource(undefined, () =>
			Promise.resolve([
				record({ duration: 240, syncedLyrics: '[00:01.00]wrong song' }),
				record({ duration: 182, syncedLyrics: null, plainLyrics: 'plain' }),
				record({ duration: 178, syncedLyrics: '[00:01.00]right song' })
			])
		);
		const lyrics = await new LyricsService(source).find(track('Song'));
		expect(lyrics).toEqual({ kind: 'synced', lines: [{ timeMs: 1_000, text: 'right song' }] });
	});

	it('reports not found when nothing is close enough, and never looks streams up', async () => {
		const { source, get } = fakeSource(undefined, () =>
			Promise.resolve([record({ duration: 300 })])
		);
		const service = new LyricsService(source);
		expect(await service.find(track('Song'))).toEqual({ kind: 'notFound' });
		get.mockClear();
		expect(await service.find(track('Radio', { isStream: true }))).toEqual({ kind: 'notFound' });
		expect(get).not.toHaveBeenCalled();
	});

	it('remembers results, sharing a lookup in progress', async () => {
		const { source, get } = fakeSource(() => Promise.resolve(record()));
		const service = new LyricsService(source);
		await Promise.all([service.find(track('Song')), service.find(track('Song'))]);
		await service.find(track('Song'));
		expect(get).toHaveBeenCalledOnce();
	});

	it('does not remember failures, so the next request tries again', async () => {
		const failure = new AppError('LYRICS_UNAVAILABLE', 'down');
		const { source, get } = fakeSource(() => Promise.reject(failure));
		const service = new LyricsService(source);
		await expect(service.find(track('Song'))).rejects.toBe(failure);
		get.mockImplementation(() => Promise.resolve(record()));
		expect((await service.find(track('Song'))).kind).toBe('synced');
	});

	it('forgets the oldest track once the cache is full', async () => {
		const { source, get } = fakeSource(() => Promise.resolve(record()));
		const service = new LyricsService(source);
		for (let i = 0; i <= LYRICS_CACHE_SIZE; i += 1) await service.find(track(`t${String(i)}`));
		get.mockClear();
		await service.find(track('t0'));
		await service.find(track(`t${String(LYRICS_CACHE_SIZE)}`));
		expect(get).toHaveBeenCalledOnce();
	});
});
