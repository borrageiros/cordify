/** Factories for library tests. Only imported by tests. */
import { testDatabase } from '../db/test-helpers.ts';
import { createLogger } from '../logger.ts';
import { FavoritesRepository } from './favorites-repository.ts';
import { PlaylistRepository } from './playlist-repository.ts';

const silentLogger = createLogger('error', () => undefined);

/** Fresh repositories over one in-memory database. */
export function testLibrary(): { favorites: FavoritesRepository; playlists: PlaylistRepository } {
	const { db, tracks } = testDatabase();
	let next = 0;
	return {
		favorites: new FavoritesRepository(db, tracks, silentLogger),
		playlists: new PlaylistRepository(db, tracks, silentLogger, () => `pl-${String(++next)}`)
	};
}
