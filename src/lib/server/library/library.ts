import { getDatabase, getTrackStore } from '../db/db.ts';
import { logger } from '../logger.ts';
import { singleton } from '../singleton.ts';
import { FavoritesRepository } from './favorites-repository.ts';
import { PlaylistRepository } from './playlist-repository.ts';

/** The app-wide favorites. */
export function getFavorites(): FavoritesRepository {
	return singleton(
		'favorites',
		() => new FavoritesRepository(getDatabase(), getTrackStore(), logger)
	);
}

/** The app-wide playlists. */
export function getPlaylists(): PlaylistRepository {
	return singleton(
		'playlists',
		() => new PlaylistRepository(getDatabase(), getTrackStore(), logger)
	);
}
