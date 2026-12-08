import { describe, expect, it } from 'vitest';
import { TrackCatalog } from '../catalog/track-catalog.ts';
import { snapshot, track } from '../player/test-helpers.ts';
import { runLibraryAction, type LibraryDeps } from './library-actions.ts';
import { testLibrary } from './test-helpers.ts';
import type { LocalLibraryAction } from '#lib/types/library.ts';

const me = { userId: 'u', guildId: 'g' };

function setup() {
	const library = testLibrary();
	const catalog = new TrackCatalog();
	const queue = snapshot('current', ['next']);
	const deps: LibraryDeps = {
		...library,
		catalog,
		queueOf: (guildId) => (guildId === 'g' ? queue : undefined)
	};
	const run = (action: LocalLibraryAction, viewer = me) =>
		runLibraryAction(deps, action, viewer, 0);
	const ref = (title: string) => ({ catalogId: catalog.issue(track(title)).id });
	return { ...library, run, ref };
}

describe('runLibraryAction', () => {
	it('likes catalog tracks and tracks in the queue', () => {
		const { favorites, run, ref } = setup();

		run({ type: 'like', track: ref('found') });
		run({ type: 'like', track: { entryId: 'id-current' } });
		run({ type: 'unlike', track: ref('found') });

		expect(favorites.list('u').map((t) => t.title)).toEqual(['current']);
	});

	it('rejects references the server does not know', () => {
		const { run } = setup();

		expect(() => run({ type: 'like', track: { catalogId: 'made-up' } })).toThrow(
			expect.objectContaining({ code: 'TRACK_EXPIRED' })
		);
		expect(() => run({ type: 'like', track: { entryId: 'gone' } })).toThrow(
			expect.objectContaining({ code: 'QUEUE_ENTRY_NOT_FOUND' })
		);
	});

	it('creates personal and server playlists, optionally with tracks', () => {
		const { playlists, run, ref } = setup();

		const personal = run({
			type: 'createPlaylist',
			name: 'Mine',
			scope: 'user',
			tracks: [ref('a')]
		});
		const shared = run({ type: 'createPlaylist', name: 'Ours', scope: 'guild', tracks: [] });

		expect(playlists.get(personal?.playlistId ?? '')).toMatchObject({
			owner: { scope: 'user', id: 'u' },
			trackCount: 1
		});
		expect(playlists.get(shared?.playlistId ?? '')?.owner).toEqual({ scope: 'guild', id: 'g' });
	});

	it("lets guild members edit the guild's playlists, but not someone else's personal ones", () => {
		const { playlists, run, ref } = setup();
		const shared = run({ type: 'createPlaylist', name: 'Ours', scope: 'guild', tracks: [] });
		const personal = run({ type: 'createPlaylist', name: 'Mine', scope: 'user', tracks: [] });
		const friend = { userId: 'friend', guildId: 'g' };

		run(
			{ type: 'addToPlaylist', playlistId: shared?.playlistId ?? '', tracks: [ref('a')] },
			friend
		);

		expect(playlists.get(shared?.playlistId ?? '')?.trackCount).toBe(1);
		expect(() =>
			run({ type: 'deletePlaylist', playlistId: personal?.playlistId ?? '' }, friend)
		).toThrow(expect.objectContaining({ code: 'PLAYLIST_NOT_FOUND' }));
	});

	it("hides a guild's playlists from the pages of another guild", () => {
		const { run } = setup();
		const shared = run({ type: 'createPlaylist', name: 'Ours', scope: 'guild', tracks: [] });

		expect(() =>
			run(
				{ type: 'renamePlaylist', playlistId: shared?.playlistId ?? '', name: 'x' },
				{ userId: 'u', guildId: 'other' }
			)
		).toThrow(expect.objectContaining({ code: 'PLAYLIST_NOT_FOUND' }));
	});

	it('copies a server playlist to the user, with its name and songs, leaving the original', () => {
		const { playlists, run, ref } = setup();
		const shared = run({
			type: 'createPlaylist',
			name: 'Ours',
			scope: 'guild',
			tracks: [ref('a'), ref('b')]
		});

		const copy = run(
			{ type: 'copyPlaylist', playlistId: shared?.playlistId ?? '', scope: 'user' },
			{ userId: 'friend', guildId: 'g' }
		);

		expect(playlists.get(copy?.playlistId ?? '')).toMatchObject({
			name: 'Ours',
			owner: { scope: 'user', id: 'friend' },
			trackCount: 2
		});
		expect(playlists.tracksOf(copy?.playlistId ?? '').map((t) => t.title)).toEqual(['a', 'b']);
		expect(playlists.get(shared?.playlistId ?? '')?.trackCount).toBe(2);
	});

	it("refuses to copy someone else's personal playlist", () => {
		const { run } = setup();
		const personal = run({ type: 'createPlaylist', name: 'Mine', scope: 'user', tracks: [] });

		expect(() =>
			run(
				{ type: 'copyPlaylist', playlistId: personal?.playlistId ?? '', scope: 'user' },
				{ userId: 'friend', guildId: 'g' }
			)
		).toThrow(expect.objectContaining({ code: 'PLAYLIST_NOT_FOUND' }));
	});
});
