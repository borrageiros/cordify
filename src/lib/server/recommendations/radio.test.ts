import { describe, expect, it, vi } from 'vitest';
import { track } from '../player/test-helpers.ts';
import { RADIO_SIZE, RadioBuilder, type TrackSearch } from './radio.ts';
import type { RelatedTracks } from './related-tracks.ts';
import type { Track } from '#lib/types/player.ts';

const titles = (tracks: readonly Track[]): string[] => tracks.map(({ title }) => title);
const named = (prefix: string, count: number): string[] =>
	Array.from({ length: count }, (_, i) => `${prefix}${String(i)}`);

function builder(relatedBySeed: Record<string, string[]>, found: Track[] = []) {
	const related = vi.fn<RelatedTracks['get']>((_guildId, seed) =>
		Promise.resolve((relatedBySeed[seed.title] ?? []).map((title) => track(title)))
	);
	const search = vi.fn<TrackSearch>(() => Promise.resolve(found));
	return { radio: new RadioBuilder({ get: related }, search), related, search };
}

describe('RadioBuilder.forTrack', () => {
	it('starts with the seed and keeps its related tracks in order, without repeats', async () => {
		const { radio } = builder({ s: ['a', 's', 'b', 'a'] });
		expect(titles(await radio.forTrack('g', track('s')))).toEqual(['s', 'a', 'b']);
	});

	it("fills a short radio with the related tracks of a couple of the seed's", async () => {
		const { radio, related } = builder({ s: ['a', 'b', 'c', 'd'], a: ['a1', 'x'], c: ['c1', 'x'] });
		expect(titles(await radio.forTrack('g', track('s')))).toEqual([
			's',
			'a',
			'b',
			'c',
			'd',
			'a1',
			'c1',
			'x'
		]);
		expect(related).toHaveBeenCalledTimes(3);
	});

	it('stops at the size of a radio, without asking for more when it is full', async () => {
		const { radio, related } = builder({ s: named('t', RADIO_SIZE + 5) });
		expect(await radio.forTrack('g', track('s'))).toHaveLength(RADIO_SIZE);
		expect(related).toHaveBeenCalledOnce();
	});

	it('is only the seed when nothing is related', async () => {
		const { radio } = builder({});
		expect(titles(await radio.forTrack('g', track('s')))).toEqual(['s']);
	});
});

describe('RadioBuilder.forArtist', () => {
	const by = (title: string, author: string): Track => track(title, { author });

	it("starts with one of the artist's tracks and mixes in theirs every few related ones", async () => {
		const found = [by('own1', 'Queen'), by('cover', 'Someone'), by('own2', 'Queen - Topic')];
		const { radio } = builder({ own1: named('r', 4), own2: named('q', 4) }, found);
		expect(titles(await radio.forArtist('g', 'queen'))).toEqual([
			'own1',
			'r0',
			'q0',
			'r1',
			'q1',
			'own2',
			'r2',
			'q2',
			'r3',
			'q3'
		]);
	});

	it('uses the top results when none name the artist, and leaves streams out', async () => {
		const found = [track('live', { author: 'Radio', isStream: true }), by('song', 'Other')];
		const { radio } = builder({ song: ['x'] }, found);
		expect(titles(await radio.forArtist('g', 'Nobody'))).toEqual(['song', 'x']);
	});
});

describe('RadioBuilder.around', () => {
	it("names a song's radio after the song, and an artist's after the main artist", async () => {
		const { radio, search } = builder({}, [track('hit', { author: 'Queen' })]);
		const seed = track('s', { author: 'Queen - Topic' });
		expect(await radio.around('g', 'track', seed)).toMatchObject({ kind: 'track', name: 's' });
		expect(await radio.around('g', 'artist', seed)).toMatchObject({
			kind: 'artist',
			name: 'Queen'
		});
		expect(search).toHaveBeenCalledWith('g', 'Queen');
	});
});
