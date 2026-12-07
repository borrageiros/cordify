import { describe, expect, it } from 'vitest';
import { track } from '../player/test-helpers.ts';
import { fromLavalinkTrack, playIdOf, toLavalinkTrack } from './track-mapping.ts';

describe('track mapping', () => {
	it('round-trips a track through the Lavalink format', () => {
		const original = track('a', { sourceName: 'spotify', durationMs: 1234 });
		expect(fromLavalinkTrack(toLavalinkTrack(original, 7))).toEqual(original);
	});

	it('stores and reads the play id in userData', () => {
		expect(playIdOf(toLavalinkTrack(track('a'), 7))).toBe(7);
		expect(playIdOf({ userData: { playId: 'x' } })).toBeUndefined();
		expect(playIdOf(null)).toBeUndefined();
	});

	it('reports unknown source names as youtube to the library', () => {
		expect(toLavalinkTrack(track('a', { sourceName: 'http' }), 1).info.sourceName).toBe('youtube');
	});

	it('drops track URLs that are not http(s)', () => {
		const unsafe = toLavalinkTrack(
			track('a', { uri: 'javascript:alert(1)', artworkUrl: 'data:image/png;base64,x' }),
			1
		);
		expect(fromLavalinkTrack(unsafe)).toMatchObject({ uri: null, artworkUrl: null });
	});

	it('skips tracks without an encoded form', () => {
		const lavalinkTrack = toLavalinkTrack(track('a'), 1);
		expect(fromLavalinkTrack({ ...lavalinkTrack, encoded: '' })).toBeUndefined();
	});
});
