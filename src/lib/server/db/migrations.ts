/**
 * Database schema, as an append-only list: migration N brings the schema from version N to
 * N + 1. Never edit or reorder a migration that has shipped; add a new one instead.
 */
export const MIGRATIONS: readonly string[] = [
	`
	CREATE TABLE tracks (
		id INTEGER PRIMARY KEY,
		source_name TEXT NOT NULL,
		identifier TEXT NOT NULL,
		-- The app's Track as JSON, validated with trackSchema when read.
		data TEXT NOT NULL,
		UNIQUE (source_name, identifier)
	) STRICT;

	CREATE TABLE plays (
		id INTEGER PRIMARY KEY,
		guild_id TEXT NOT NULL,
		track_id INTEGER NOT NULL REFERENCES tracks (id) ON DELETE CASCADE,
		requester_id TEXT NOT NULL,
		requester_name TEXT NOT NULL,
		-- Epoch milliseconds.
		played_at INTEGER NOT NULL
	) STRICT;

	CREATE INDEX plays_by_guild_time ON plays (guild_id, played_at DESC);
	CREATE INDEX plays_by_track ON plays (track_id);
	`,
	`
	CREATE TABLE favorites (
		user_id TEXT NOT NULL,
		track_id INTEGER NOT NULL REFERENCES tracks (id),
		added_at INTEGER NOT NULL,
		PRIMARY KEY (user_id, track_id)
	) STRICT;

	CREATE INDEX favorites_by_user_time ON favorites (user_id, added_at DESC);
	CREATE INDEX favorites_by_track ON favorites (track_id);

	CREATE TABLE playlists (
		id TEXT PRIMARY KEY,
		-- 'user' (personal) or 'guild' (shared by a server), and the id of that user or guild.
		owner_kind TEXT NOT NULL CHECK (owner_kind IN ('user', 'guild')),
		owner_id TEXT NOT NULL,
		name TEXT NOT NULL,
		created_by TEXT NOT NULL,
		created_at INTEGER NOT NULL,
		updated_at INTEGER NOT NULL
	) STRICT;

	CREATE INDEX playlists_by_owner ON playlists (owner_kind, owner_id, updated_at DESC);

	CREATE TABLE playlist_tracks (
		id INTEGER PRIMARY KEY,
		playlist_id TEXT NOT NULL REFERENCES playlists (id) ON DELETE CASCADE,
		track_id INTEGER NOT NULL REFERENCES tracks (id),
		added_by TEXT NOT NULL,
		added_at INTEGER NOT NULL,
		UNIQUE (playlist_id, track_id)
	) STRICT;

	CREATE INDEX playlist_tracks_by_track ON playlist_tracks (track_id);
	`,
	`
	CREATE TABLE guild_settings (
		guild_id TEXT PRIMARY KEY,
		-- 0 or 1.
		autoplay INTEGER NOT NULL DEFAULT 0 CHECK (autoplay IN (0, 1))
	) STRICT;
	`,
	`
	-- The admin statistics filter plays by time across every guild.
	CREATE INDEX plays_by_time ON plays (played_at);
	`,
	`
	-- A person's own statistics filter plays by who asked for them.
	CREATE INDEX plays_by_requester_time ON plays (requester_id, played_at);
	`
];
