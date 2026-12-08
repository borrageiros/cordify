/** Player data shared by the server and the client. The client validates SSE payloads with these schemas. */
import { z } from 'zod';
import { effectsSchema } from './effects.ts';
import { equalizerSchema } from './equalizer.ts';
import { sleepTimerSchema } from './sleep-timer.ts';

/** Highest volume, in percent. Lavalink allows more, but it distorts. */
export const MAX_VOLUME = 100;

/** Most upcoming entries a queue can hold. */
export const MAX_QUEUE_SIZE = 500;

/** Where added tracks go: playing right away, after the current one, or at the end. */
export const QUEUE_POSITIONS = ['now', 'next', 'last'] as const;
export const queuePositionSchema = z.enum(QUEUE_POSITIONS);
export type QueuePosition = z.infer<typeof queuePositionSchema>;

export const LOOP_MODES = ['off', 'track', 'queue'] as const;
export const loopModeSchema = z.enum(LOOP_MODES);
export type LoopMode = z.infer<typeof loopModeSchema>;

export const PLAYER_STATUSES = ['idle', 'playing', 'paused'] as const;
export const playerStatusSchema = z.enum(PLAYER_STATUSES);
export type PlayerStatus = z.infer<typeof playerStatusSchema>;

export const trackSchema = z.object({
	/** Lavalink's encoded track, needed to play it. */
	encoded: z.string().min(1),
	/** Id of the track in its source, such as the YouTube video id. */
	identifier: z.string(),
	title: z.string(),
	author: z.string(),
	durationMs: z.number().int().nonnegative(),
	isStream: z.boolean(),
	uri: z.string().nullable(),
	artworkUrl: z.string().nullable(),
	sourceName: z.string()
});
export type Track = z.infer<typeof trackSchema>;

/** The user who added a track, from Discord or the web. */
export const requesterSchema = z.object({
	id: z.string().min(1),
	displayName: z.string()
});
export type Requester = z.infer<typeof requesterSchema>;

/** Requester of the tracks autoplay adds. Discord ids are numeric, so it cannot clash. */
export const AUTOPLAY_REQUESTER: Requester = { id: 'autoplay', displayName: 'Autoplay' };

/** A track in a queue. `entryId` tells apart two copies of the same track. */
export const queueEntrySchema = z.object({
	entryId: z.string().min(1),
	track: trackSchema,
	requester: requesterSchema
});
export type QueueEntry = z.infer<typeof queueEntrySchema>;

/** Full player state, sent to the web on every change. */
export const playerSnapshotSchema = z.object({
	guildId: z.string(),
	voiceChannelId: z.string(),
	status: playerStatusSchema,
	current: queueEntrySchema.nullable(),
	/** Position at `positionUpdatedAt`. While playing, the client adds the time elapsed since then. */
	positionMs: z.number().int().nonnegative(),
	/** Epoch milliseconds. */
	positionUpdatedAt: z.number().int(),
	upcoming: z.array(queueEntrySchema),
	hasPrevious: z.boolean(),
	loop: loopModeSchema,
	volume: z.number().int().min(0).max(MAX_VOLUME),
	equalizer: equalizerSchema,
	effects: effectsSchema,
	/** The sleep timer, or `null` when it is off. */
	sleep: sleepTimerSchema.nullable(),
	/** Whether the guild keeps playing related tracks when the queue runs out. */
	autoplay: z.boolean()
});
export type PlayerSnapshot = z.infer<typeof playerSnapshotSchema>;
