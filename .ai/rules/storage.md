# Storage

Data that must survive a restart lives in one SQLite file, opened with Node's built-in `node:sqlite` (`DatabaseSync`). No ORM and no extra driver. The path comes from `DATABASE_PATH` (default `data/cordify.db`, gitignored); in a container that folder is a volume.

Only persistent data goes here. Players, queues and sessions stay in memory.

## Schema and migrations

- The schema is the append-only list in `db/migrations.ts`, tracked with `PRAGMA user_version`. Migrations run at startup, each in a transaction.
- Never edit, reorder or remove a migration that has shipped. Change the schema with a new one.
- Tables are `STRICT`. Times are epoch milliseconds in `INTEGER` columns. Foreign keys are on.
- Tracks are stored once in `tracks` (`TrackStore`) and referenced by id. A new table that references tracks must also be checked in `TrackStore.deleteUnused`.

## Queries

- SQL lives only in repository classes (`history/history-repository.ts`, ...), next to the feature that owns the data. Nothing else runs queries.
- Always bind values with `?` parameters. Never build SQL from input.
- Validate every row read with a zod schema before using it. Track JSON goes through `parseStoredTrack`; a row that no longer parses is skipped and logged, not fatal.
- Writes that change more than one row or table go through `transaction()`.
- Queries are synchronous and must stay small: index every column used to filter or sort, and always pass a `LIMIT` for lists.

## Robustness

- A storage failure must not stop playback. Code that writes from player events catches, logs and goes on.
- Data grows: every table that grows with use has a retention rule (history keeps a year, pruned daily) or a hard limit checked on write (favorites, playlists per owner, tracks per playlist; see `#lib/types/library.ts`).

## Tests

- Use a fresh in-memory database per test (`testDatabase()` in `db/test-helpers.ts`). Never touch the real file.
