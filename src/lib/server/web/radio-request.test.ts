import { describe, expect, it } from 'vitest';
import { radioRequestOf } from './radio-request.ts';
import { MAX_QUERY_LENGTH } from '#lib/types/player-actions.ts';

const of = (query: string) => radioRequestOf(new URLSearchParams(query));

describe('radioRequestOf', () => {
	it('reads a song by catalog id or queue entry, and an artist by name', () => {
		expect(of('track=c1')).toEqual({ kind: 'track', ref: { catalogId: 'c1' } });
		expect(of('entry=e1')).toEqual({ kind: 'track', ref: { entryId: 'e1' } });
		expect(of('artist=%20Queen%20')).toEqual({ kind: 'artist', name: 'Queen' });
	});

	it('names no radio without exactly one valid parameter', () => {
		expect(of('')).toBeNull();
		expect(of('track=c1&artist=Queen')).toBeNull();
		expect(of('track=')).toBeNull();
		expect(of('artist=%20')).toBeNull();
		expect(of(`artist=${'a'.repeat(MAX_QUERY_LENGTH + 1)}`)).toBeNull();
	});
});
