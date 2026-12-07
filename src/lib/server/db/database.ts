/**
 * Opens the SQLite database (`node:sqlite`, built into Node) and brings its schema up to date.
 * Queries are synchronous: they are small and local, and a single process owns the file.
 */
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { MIGRATIONS } from './migrations.ts';

/** Path of a private, throwaway database. For tests. */
export const IN_MEMORY = ':memory:';

/** How long a query waits for a lock before failing. */
const BUSY_TIMEOUT_MS = 5000;

const userVersionSchema = z.object({ user_version: z.number().int().nonnegative() });

/**
 * Opens the database at `path`, creating its folder and file if needed, and applies pending
 * migrations.
 * @throws {Error} if the file has a newer schema than this app knows, or a migration fails.
 */
export function openDatabase(path: string): DatabaseSync {
	if (path !== IN_MEMORY) mkdirSync(dirname(path), { recursive: true });
	const db = new DatabaseSync(path, {
		enableForeignKeyConstraints: true,
		timeout: BUSY_TIMEOUT_MS
	});
	// Write-ahead logging: readers do not block the writer, and crashes do not corrupt the file.
	db.exec('PRAGMA journal_mode = WAL');
	migrate(db, MIGRATIONS);
	return db;
}

/**
 * Applies the migrations after the database's `user_version`, each in its own transaction.
 * @throws {Error} if the database is at a version past the end of `migrations`.
 */
export function migrate(db: DatabaseSync, migrations: readonly string[]): void {
	const { user_version: current } = userVersionSchema.parse(
		db.prepare('PRAGMA user_version').get()
	);
	if (current > migrations.length) {
		throw new Error(
			`database schema is version ${String(current)}, newer than this app (${String(migrations.length)})`
		);
	}

	for (const [index, sql] of migrations.entries()) {
		if (index < current) continue;
		transaction(db, () => {
			db.exec(sql);
			// PRAGMA does not accept parameters; the value is an integer we control.
			db.exec(`PRAGMA user_version = ${String(index + 1)}`);
		});
	}
}

/** Runs `work` in a transaction: committed if it returns, rolled back if it throws. */
export function transaction<T>(db: DatabaseSync, work: () => T): T {
	db.exec('BEGIN');
	try {
		const result = work();
		db.exec('COMMIT');
		return result;
	} catch (error) {
		db.exec('ROLLBACK');
		throw error;
	}
}
