import { describe, expect, it } from 'vitest';
import { track } from '../player/test-helpers.ts';
import { testLibrary } from './test-helpers.ts';
import { MAX_FAVORITES } from '#lib/types/library.ts';
import { trackKey } from '#lib/utils/track-key.ts';

const titles = (tracks: readonly { title: string }[]): string[] => tracks.map((t) => t.title);

describe('FavoritesRepository', () => {
	it('lists favorites newest first, each once', () => {
		const { favorites } = testLibrary();
		favorites.add('u', track('a'), 1);
		favorites.add('u', track('b'), 2);
		favorites.add('u', track('a'), 3);

		expect(titles(favorites.list('u'))).toEqual(['a', 'b']);
		expect(favorites.count('u')).toBe(2);
		expect(favorites.keys('u').toSorted()).toEqual([trackKey(track('a')), trackKey(track('b'))]);
	});

	it('counts the favorites of every user together', () => {
		const { favorites } = testLibrary();
		favorites.add('u', track('a'), 1);
		favorites.add('other', track('a'), 1);
		favorites.add('other', track('b'), 2);

		expect(favorites.countAll()).toBe(3);
	});

	it('removes favorites and keeps users apart', () => {
		const { favorites } = testLibrary();
		favorites.add('u', track('a'), 1);
		favorites.add('other', track('a'), 1);

		favorites.remove('u', track('a'));
		favorites.remove('u', track('never-saved'));

		expect(favorites.list('u')).toEqual([]);
		expect(titles(favorites.list('other'))).toEqual(['a']);
	});

	it(`refuses more than ${String(MAX_FAVORITES)} favorites`, () => {
		const { favorites } = testLibrary();
		for (let i = 0; i < MAX_FAVORITES; i++) favorites.add('u', track(String(i)), i);

		expect(() => {
			favorites.add('u', track('one too many'), 0);
		}).toThrow(expect.objectContaining({ code: 'FAVORITES_FULL' }));
		expect(() => {
			favorites.add('u', track('0'), 0);
		}).not.toThrow();
	});
});
