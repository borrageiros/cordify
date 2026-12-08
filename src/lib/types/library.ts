/** The library (favorites and playlists) as shared by the server and the web. */
import { z } from 'zod';
import { MAX_QUEUE_SIZE } from './player.ts';

/** Personal playlists belong to a user, in any server; server playlists to one guild. */
export const PLAYLIST_SCOPES = ['user', 'guild'] as const;
export const playlistScopeSchema = z.enum(PLAYLIST_SCOPES);
export type PlaylistScope = z.infer<typeof playlistScopeSchema>;

export const MAX_PLAYLIST_NAME_LENGTH = 100;
/** Same as the queue, so a whole playlist always fits in it. */
export const MAX_PLAYLIST_TRACKS = MAX_QUEUE_SIZE;
/** Most playlists of one owner (a user, or a guild). */
export const MAX_PLAYLISTS = 100;
export const MAX_FAVORITES = 1000;

/** Longest id accepted for catalog ids, entry ids and playlist ids; real ones are UUIDs. */
const MAX_ID_LENGTH = 64;
const idSchema = z.string().min(1).max(MAX_ID_LENGTH);

/**
 * A track the server already knows: one it listed (catalog id) or one in the player's queue
 * (entry id, including the current one). The web never sends track data.
 */
export const trackRefSchema = z.union([
	z.object({ catalogId: idSchema }),
	z.object({ entryId: idSchema })
]);
export type TrackRef = z.infer<typeof trackRefSchema>;

const playlistNameSchema = z.string().trim().min(1).max(MAX_PLAYLIST_NAME_LENGTH);

/** Longest playlist link accepted; real ones are far shorter. */
export const MAX_PLAYLIST_URL_LENGTH = 500;
const playlistUrlSchema = z
	.url({ protocol: /^https?$/ })
	.trim()
	.max(MAX_PLAYLIST_URL_LENGTH);

export const libraryActionSchema = z.discriminatedUnion('type', [
	z.object({ type: z.literal('like'), track: trackRefSchema }),
	z.object({ type: z.literal('unlike'), track: trackRefSchema }),
	z.object({
		type: z.literal('createPlaylist'),
		name: playlistNameSchema,
		scope: playlistScopeSchema,
		/** Tracks to add right away, to create a playlist from a song. */
		tracks: z.array(trackRefSchema).max(MAX_PLAYLIST_TRACKS).default([])
	}),
	z.object({ type: z.literal('renamePlaylist'), playlistId: idSchema, name: playlistNameSchema }),
	z.object({ type: z.literal('deletePlaylist'), playlistId: idSchema }),
	z.object({
		type: z.literal('addToPlaylist'),
		playlistId: idSchema,
		tracks: z.array(trackRefSchema).min(1).max(MAX_PLAYLIST_TRACKS)
	}),
	z.object({ type: z.literal('removeFromPlaylist'), playlistId: idSchema, track: trackRefSchema }),
	/** A new playlist from a YouTube or Spotify playlist link, with its name and songs. */
	z.object({
		type: z.literal('importPlaylist'),
		url: playlistUrlSchema,
		scope: playlistScopeSchema
	}),
	/** A new playlist with the same name and songs, personal or the server's. */
	z.object({ type: z.literal('copyPlaylist'), playlistId: idSchema, scope: playlistScopeSchema })
]);
export type LibraryAction = z.infer<typeof libraryActionSchema>;

/** The actions that only change the library; importing also searches music, so it is apart. */
export type LocalLibraryAction = Exclude<LibraryAction, { type: 'importPlaylist' }>;

/** How a new playlist starts: empty with a name, or imported from a playlist link. */
export type PlaylistSource =
	| { readonly kind: 'empty'; readonly name: string }
	| { readonly kind: 'link'; readonly url: string };

/** Body of a successful `createPlaylist`, `importPlaylist` or `copyPlaylist`. */
export const createdPlaylistSchema = z.object({ playlistId: z.string() });

export interface PlaylistSummary {
	readonly id: string;
	readonly name: string;
	readonly scope: PlaylistScope;
	readonly trackCount: number;
}

/** What every page of a guild knows about the user's library there. */
export interface LibraryView {
	/** `trackKey` of every favorite, to show which tracks are liked. */
	readonly likedKeys: readonly string[];
	readonly favoritesCount: number;
	/** The user's playlists, then the guild's. */
	readonly playlists: readonly PlaylistSummary[];
}

/** Load dependency of the library; the web invalidates it after every library change. */
export const LIBRARY_DEPENDENCY = 'app:library';
