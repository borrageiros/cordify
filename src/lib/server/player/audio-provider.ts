import type { AudioBackend } from './audio-backend.ts';
import type { TrackEndReason } from './guild-player.ts';
import type { Track } from '#lib/types/player.ts';

/** Callbacks from an audio backend to its player. */
export interface BackendEvents {
	/** Playback `playId` ended on its own. See `AudioBackend` for which ends count. */
	onTrackEnd(playId: number, reason: TrackEndReason, error?: unknown): void;
	onPositionUpdate(playId: number, positionMs: number): void;
	/** The backend stopped working for good (voice connection lost, no node left...). */
	onLost(reason: string): void;
}

export interface SearchResult {
	readonly tracks: readonly Track[];
	/** Set when the query was a playlist link. */
	readonly playlistName: string | null;
}

/** Creates audio backends and searches music. Implemented on top of Lavalink. */
export interface AudioProvider {
	/**
	 * Joins `voiceChannelId` and returns a backend that plays there.
	 * @throws {AppError} `NO_NODE_AVAILABLE` or `VOICE_CONNECTION_FAILED`.
	 */
	connect(guildId: string, voiceChannelId: string, events: BackendEvents): Promise<AudioBackend>;
	/**
	 * Resolves a link or searches text, trying each music source in order of preference.
	 * Uses the guild's node when it has a backend, so the results can be played there.
	 * @throws {AppError} `NO_NODE_AVAILABLE`.
	 */
	search(guildId: string, query: string): Promise<SearchResult>;
	/**
	 * Tracks similar to `seed`, for recommendations and autoplay. Never throws: returns an empty
	 * list when the nodes cannot provide any.
	 */
	related(guildId: string, seed: Track): Promise<readonly Track[]>;
}
