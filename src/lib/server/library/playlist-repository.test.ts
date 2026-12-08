import { describe, expect, it } from 'vitest';
import { track } from '../player/test-helpers.ts';
import { testLibrary } from './test-helpers.ts';
import { MAX_PLAYLIST_TRACKS, MAX_PLAYLISTS } from '#lib/types/library.ts';

const mine = { scope: 'user', id: 'u' } as const;
const server = { scope: 'guild', id: 'g' } as const;

describe('PlaylistRepository', () => {
	it('creates, renames and deletes playlists', () => {
		const { playlists } = testLibrary();
		const id = playlists.create(mine, 'Road trip', 'u', 1);

		playlists.rename(id, 'Summer', 2);
		expect(playlists.get(id)).toMatchObject({
			name: 'Summer',
			scope: 'user',
			trackCount: 0,
			owner: mine
		});

		playlists.delete(id);
		expect(playlists.get(id)).toBeUndefined();
	});

	it('counts the playlists of every owner together', () => {
		const { playlists } = testLibrary();
		playlists.create(mine, 'A', 'u', 1);
		playlists.create(server, 'B', 'u', 2);

		expect(playlists.countAll()).toBe(2);
	});

	it('keeps tracks in the order added, once each', () => {
		const { playlists } = testLibrary();
		const id = playlists.create(server, 'Party', 'u', 1);

		playlists.addTracks(id, [track('a'), track('b')], 'u', 2);
		playlists.addTracks(id, [track('a'), track('c')], 'u', 3);
		playlists.removeTrack(id, track('b'), 4);

		expect(playlists.tracksOf(id).map((t) => t.title)).toEqual(['a', 'c']);
		expect(playlists.get(id)?.trackCount).toBe(2);
	});

	it('lists the playlists of each owner, most recently changed first', () => {
		const { playlists } = testLibrary();
		const older = playlists.create(mine, 'Older', 'u', 1);
		playlists.create(mine, 'Newer', 'u', 2);
		playlists.create(server, 'Shared', 'u', 3);
		playlists.create({ scope: 'user', id: 'someone else' }, 'Theirs', 'x', 4);
		playlists.addTracks(older, [track('a')], 'u', 5);

		expect(playlists.listFor([mine, server]).map((p) => p.name)).toEqual([
			'Older',
			'Newer',
			'Shared'
		]);
	});

	it('limits playlists per owner and tracks per playlist', () => {
		const { playlists } = testLibrary();
		for (let i = 0; i < MAX_PLAYLISTS; i++) playlists.create(mine, String(i), 'u', i);
		expect(() => playlists.create(mine, 'one more', 'u', 0)).toThrow(
			expect.objectContaining({ code: 'PLAYLIST_LIMIT' })
		);

		const id = playlists.create(server, 'Big', 'u', 0);
		const tracks = Array.from({ length: MAX_PLAYLIST_TRACKS }, (_, i) => track(String(i)));
		playlists.addTracks(id, tracks, 'u', 0);
		expect(() => {
			playlists.addTracks(id, [track('one more')], 'u', 0);
		}).toThrow(expect.objectContaining({ code: 'PLAYLIST_FULL' }));
		expect(playlists.get(id)?.trackCount).toBe(MAX_PLAYLIST_TRACKS);
	});
});
