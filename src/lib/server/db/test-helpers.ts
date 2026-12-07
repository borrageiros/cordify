/** Factories for database tests. Only imported by tests. */
import type { DatabaseSync } from 'node:sqlite';
import { IN_MEMORY, openDatabase } from './database.ts';
import { TrackStore } from './track-store.ts';

/** A fresh, migrated in-memory database and its track store. */
export function testDatabase(): { db: DatabaseSync; tracks: TrackStore } {
	const db = openDatabase(IN_MEMORY);
	return { db, tracks: new TrackStore(db) };
}
