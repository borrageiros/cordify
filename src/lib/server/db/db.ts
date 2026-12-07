import type { DatabaseSync } from 'node:sqlite';
import { DATABASE_PATH } from '$app/env/private';
import { singleton } from '../singleton.ts';
import { openDatabase } from './database.ts';
import { TrackStore } from './track-store.ts';

/** The app-wide database, at `DATABASE_PATH`. Opened and migrated on first use. */
export function getDatabase(): DatabaseSync {
	return singleton('database', () => openDatabase(DATABASE_PATH));
}

/** The app-wide store of saved tracks. */
export function getTrackStore(): TrackStore {
	return singleton('trackStore', () => new TrackStore(getDatabase()));
}
