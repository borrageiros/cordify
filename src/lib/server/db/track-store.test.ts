import { describe, expect, it } from 'vitest';
import { track } from '../player/test-helpers.ts';
import { testDatabase } from './test-helpers.ts';
import { parseStoredTrack } from './track-store.ts';

describe('TrackStore', () => {
	it('stores a track once and refreshes its data', () => {
		const { db, tracks } = testDatabase();

		const first = tracks.save(track('a'));
		const again = tracks.save(track('a', { title: 'a (remastered)' }));

		expect(again).toBe(first);
		const row = db.prepare('SELECT data FROM tracks').all();
		expect(row).toHaveLength(1);
		expect(parseStoredTrack(String(row[0]?.data))?.title).toBe('a (remastered)');
	});

	it('deletes tracks nothing refers to', () => {
		const { tracks } = testDatabase();
		tracks.save(track('a'));

		expect(tracks.deleteUnused()).toBe(1);
	});
});

describe('parseStoredTrack', () => {
	it('reads saved tracks and rejects broken data', () => {
		expect(parseStoredTrack(JSON.stringify(track('a')))).toEqual(track('a'));
		expect(parseStoredTrack('{"title": 1}')).toBeUndefined();
		expect(parseStoredTrack('not json')).toBeUndefined();
	});
});
