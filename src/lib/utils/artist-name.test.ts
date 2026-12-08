import { describe, expect, it } from 'vitest';
import { artistName, isByArtist } from './artist-name.ts';

describe('artistName', () => {
	it.each([
		['Rosalía - Topic', 'Rosalía'],
		['TaylorSwiftVEVO', 'TaylorSwift'],
		['Bad Bunny, Jhay Cortez', 'Bad Bunny'],
		['Calvin Harris & Dua Lipa', 'Calvin Harris'],
		['Daft Punk feat. Pharrell Williams', 'Daft Punk'],
		['Coldplay Official', 'Coldplay'],
		['Queen', 'Queen']
	])('reads %s as %s', (author, artist) => {
		expect(artistName(author)).toBe(artist);
	});

	it('keeps the author when cleaning would leave nothing', () => {
		expect(artistName('VEVO')).toBe('VEVO');
	});
});

describe('isByArtist', () => {
	it('matches regardless of case, accents, spaces and channel names', () => {
		expect(isByArtist('TaylorSwiftVEVO', 'Taylor Swift')).toBe(true);
		expect(isByArtist('Rosalia - Topic', 'Rosalía')).toBe(true);
		expect(isByArtist('Bad Bunny, Jhay Cortez', 'jhay cortez')).toBe(true);
	});

	it('rejects other artists and empty names', () => {
		expect(isByArtist('Coldplay', 'Queen')).toBe(false);
		expect(isByArtist('Coldplay', '  ')).toBe(false);
	});
});
