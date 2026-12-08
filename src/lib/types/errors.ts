import { z } from 'zod';

/**
 * Stable codes for errors shown to users. Each code has a message under `errors.<code>`
 * in every i18n dictionary. Shared with the client so the UI can translate them.
 */
export const ERROR_CODES = [
	'INTERNAL',
	'NOTHING_PLAYING',
	'NO_PREVIOUS_TRACK',
	'NOT_SEEKABLE',
	'QUEUE_FULL',
	'QUEUE_ENTRY_NOT_FOUND',
	'PLAYER_UNAVAILABLE',
	'NOT_IN_GUILD',
	'NOT_IN_VOICE_CHANNEL',
	'NOT_IN_SAME_VOICE_CHANNEL',
	'NO_RESULTS',
	'NO_NODE_AVAILABLE',
	'VOICE_CONNECTION_FAILED',
	'LOGIN_FAILED',
	'NOT_SIGNED_IN',
	'INVALID_REQUEST',
	'INVALID_TIME',
	'TRACK_EXPIRED',
	'PLAYLIST_NOT_FOUND',
	'PLAYLIST_FULL',
	'PLAYLIST_LIMIT',
	'FAVORITES_FULL',
	'EQUALIZER_UNAVAILABLE',
	'EFFECTS_UNAVAILABLE',
	'LYRICS_UNAVAILABLE',
	'NOT_A_PLAYLIST'
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

/**
 * A failure as the web shows it: a code to translate as `errors.<code>`, and its parameters.
 * Endpoints answer with this body; unknown codes read as `INTERNAL`.
 */
export const webErrorSchema = z.object({
	code: z.enum(ERROR_CODES).catch('INTERNAL'),
	params: z.record(z.string(), z.union([z.string(), z.number()])).default({})
});
export type WebError = z.infer<typeof webErrorSchema>;
