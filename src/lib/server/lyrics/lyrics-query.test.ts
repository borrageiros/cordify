import { describe, expect, it } from 'vitest';
import { lyricsQuery } from './lyrics-query.ts';

const youtube = (title: string, author = 'Some Channel') => ({
	title,
	author,
	sourceName: 'youtube'
});

describe('lyricsQuery', () => {
	it('splits "Artist - Song" YouTube titles and drops the noise', () => {
		expect(lyricsQuery(youtube('Daft Punk - Get Lucky (Official Video) [4K]'))).toEqual({
			artistName: 'Daft Punk',
			trackName: 'Get Lucky'
		});
	});

	it('drops featured artists and what follows a pipe', () => {
		expect(lyricsQuery(youtube('Rosalía - Despechá ft. Someone | Motomami Live'))).toEqual({
			artistName: 'Rosalía',
			trackName: 'Despechá'
		});
	});

	it('uses the channel as the artist when the title has no dash', () => {
		expect(lyricsQuery(youtube('Bohemian Rhapsody (Remastered 2011)', 'QueenVEVO'))).toEqual({
			artistName: 'Queen',
			trackName: 'Bohemian Rhapsody'
		});
	});

	it('trusts the titles of automatic "Topic" channels', () => {
		expect(lyricsQuery(youtube('Song - Part 2', 'Artist - Topic'))).toEqual({
			artistName: 'Artist',
			trackName: 'Song - Part 2'
		});
	});

	it('keeps dashes in titles from other sources, but drops remaster suffixes', () => {
		expect(
			lyricsQuery({
				title: 'Here Comes the Sun - Remastered 2009',
				author: 'The Beatles',
				sourceName: 'spotify'
			})
		).toEqual({ artistName: 'The Beatles', trackName: 'Here Comes the Sun' });
	});
});
