import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { IN_MEMORY, migrate, transaction } from './database.ts';

const version = (db: DatabaseSync): unknown => db.prepare('PRAGMA user_version').get();
const tables = (db: DatabaseSync): unknown[] =>
	db
		.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
		.all()
		.map((row) => row.name);

describe('migrate', () => {
	const migrations = ['CREATE TABLE a (id INTEGER) STRICT;', 'CREATE TABLE b (id INTEGER) STRICT;'];

	it('applies pending migrations and records the version', () => {
		const db = new DatabaseSync(IN_MEMORY);

		migrate(db, migrations);

		expect(version(db)).toEqual({ user_version: 2 });
		expect(tables(db)).toEqual(['a', 'b']);
	});

	it('only applies migrations added since the last run', () => {
		const db = new DatabaseSync(IN_MEMORY);
		migrate(db, migrations.slice(0, 1));

		migrate(db, migrations);
		migrate(db, migrations);

		expect(tables(db)).toEqual(['a', 'b']);
	});

	it('refuses a database newer than the app', () => {
		const db = new DatabaseSync(IN_MEMORY);
		migrate(db, migrations);

		expect(() => {
			migrate(db, migrations.slice(0, 1));
		}).toThrow(/newer/);
	});

	it('leaves the version untouched when a migration fails', () => {
		const db = new DatabaseSync(IN_MEMORY);

		expect(() => {
			migrate(db, ['CREATE TABLE a (id INTEGER) STRICT; NOT SQL;']);
		}).toThrow();
		expect(version(db)).toEqual({ user_version: 0 });
		expect(tables(db)).toEqual([]);
	});
});

describe('transaction', () => {
	it('rolls back every change when the work throws', () => {
		const db = new DatabaseSync(IN_MEMORY);
		db.exec('CREATE TABLE a (id INTEGER) STRICT');

		expect(() =>
			transaction(db, () => {
				db.exec('INSERT INTO a VALUES (1)');
				throw new Error('boom');
			})
		).toThrow('boom');
		expect(db.prepare('SELECT COUNT(*) AS n FROM a').get()).toEqual({ n: 0 });
	});
});
