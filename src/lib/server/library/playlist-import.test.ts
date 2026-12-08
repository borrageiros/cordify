import { describe, expect, it } from 'vitest';
import { track } from '../player/test-helpers.ts';
import { importPlaylist } from './playlist-import.ts';
import { testLibrary } from './test-helpers.ts';
import { MAX_PLAYLIST_TRACKS } from '#lib/types/library.ts';

const viewer = { userId: 'u', guildId: 'g' };
const URL = 'https://www.youtube.com/playlist?list=abc';

describe('importPlaylist', () => {
	it('creates a playlist with the name and songs of the link', async () => {
		const { playlists } = testLibrary();
		const { playlistId } = await importPlaylist(
			playlists,
			() => Promise.resolve({ tracks: [track('a'), track('b')], playlistName: 'Road trip' }),
			{ url: URL, scope: 'guild', viewer, now: 0 }
		);

		expect(playlists.get(playlistId)).toMatchObject({
			name: 'Road trip',
			owner: { scope: 'guild', id: 'g' },
			trackCount: 2
		});
	});

	it('refuses links to a single song, creating nothing', async () => {
		const { playlists } = testLibrary();
		await expect(
			importPlaylist(
				playlists,
				() => Promise.resolve({ tracks: [track('a')], playlistName: null }),
				{
					url: URL,
					scope: 'user',
					viewer,
					now: 0
				}
			)
		).rejects.toMatchObject({ code: 'NOT_A_PLAYLIST' });
		expect(playlists.countAll()).toBe(0);
	});

	it('keeps the first songs of a playlist too long to fit', async () => {
		const { playlists } = testLibrary();
		const tracks = Array.from({ length: MAX_PLAYLIST_TRACKS + 5 }, (_, i) =>
			track(`t${String(i)}`)
		);
		const { playlistId } = await importPlaylist(
			playlists,
			() => Promise.resolve({ tracks, playlistName: 'Huge' }),
			{ url: URL, scope: 'user', viewer, now: 0 }
		);
		expect(playlists.get(playlistId)?.trackCount).toBe(MAX_PLAYLIST_TRACKS);
	});

	it('falls back to the link when the playlist has no name', async () => {
		const { playlists } = testLibrary();
		const { playlistId } = await importPlaylist(
			playlists,
			() => Promise.resolve({ tracks: [track('a')], playlistName: '  ' }),
			{ url: URL, scope: 'user', viewer, now: 0 }
		);
		expect(playlists.get(playlistId)?.name).toBe(URL);
	});
});
