import { describe, expect, it } from 'vitest';
import { TrackCatalog } from '../catalog/track-catalog.ts';
import { createLogger } from '../logger.ts';
import type { SearchResult } from '../player/audio-provider.ts';
import { PlayerRegistry } from '../player/player-registry.ts';
import { PlayerService } from '../player/player-service.ts';
import { fakeProvider, track } from '../player/test-helpers.ts';
import { SEARCH_RESULT_LIMIT, searchTracks } from './search-tracks.ts';
import { MAX_QUERY_LENGTH } from '#lib/types/player-actions.ts';

const silentLogger = createLogger('error', () => undefined);
const many = Array.from({ length: SEARCH_RESULT_LIMIT + 5 }, (_, i) => track(String(i)));

function search(result: SearchResult, query = 'song') {
	const players = new PlayerService(
		new PlayerRegistry(silentLogger),
		fakeProvider({ search: () => Promise.resolve(result) }),
		silentLogger
	);
	return searchTracks(players, new TrackCatalog(), 'g', query);
}

describe('searchTracks', () => {
	it('limits text search results', async () => {
		const result = await search({ tracks: many, playlistName: null });

		expect(result.tracks).toHaveLength(SEARCH_RESULT_LIMIT);
	});

	it('keeps every track of a playlist', async () => {
		const result = await search({ tracks: many, playlistName: 'Mix' });

		expect(result).toMatchObject({ playlistName: 'Mix' });
		expect(result.tracks).toHaveLength(many.length);
	});

	it('reports searches without results', async () => {
		await expect(search({ tracks: [], playlistName: null })).rejects.toMatchObject({
			code: 'NO_RESULTS'
		});
	});

	it('rejects overly long queries', async () => {
		await expect(
			search({ tracks: many, playlistName: null }, 'x'.repeat(MAX_QUERY_LENGTH + 1))
		).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
	});
});
