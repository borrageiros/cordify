/** Player actions the web can send. Validated on the server with the same schema. */
import { z } from 'zod';
import { effectsSchema } from './effects.ts';
import { equalizerSchema } from './equalizer.ts';
import { sleepChoiceSchema } from './sleep-timer.ts';
import { MAX_QUEUE_SIZE, MAX_VOLUME, loopModeSchema, queuePositionSchema } from './player.ts';

/** Longest catalog id accepted; real ones are UUIDs. */
const MAX_TRACK_ID_LENGTH = 64;

export const MAX_QUERY_LENGTH = 200;
/** Query parameter of a guild's search page. */
export const SEARCH_QUERY_PARAM = 'q';

export const playerActionSchema = z.discriminatedUnion('type', [
	/** Tracks the server listed (search results, history), by catalog id. */
	z.object({
		type: z.literal('enqueue'),
		trackIds: z.array(z.string().min(1).max(MAX_TRACK_ID_LENGTH)).min(1).max(MAX_QUEUE_SIZE),
		position: queuePositionSchema
	}),
	z.object({ type: z.literal('pause') }),
	z.object({ type: z.literal('resume') }),
	z.object({ type: z.literal('skip') }),
	z.object({ type: z.literal('previous') }),
	z.object({ type: z.literal('stop') }),
	/** Disconnects the bot from the voice channel; the player and its queue are gone. */
	z.object({ type: z.literal('leave') }),
	z.object({ type: z.literal('seek'), positionMs: z.number().int().nonnegative() }),
	z.object({ type: z.literal('volume'), volume: z.number().int().min(0).max(MAX_VOLUME) }),
	z.object({ type: z.literal('equalizer'), equalizer: equalizerSchema }),
	z.object({ type: z.literal('effects'), effects: effectsSchema }),
	z.object({ type: z.literal('sleep'), choice: sleepChoiceSchema }),
	z.object({ type: z.literal('loop'), mode: loopModeSchema }),
	z.object({ type: z.literal('autoplay'), enabled: z.boolean() }),
	z.object({ type: z.literal('shuffle') }),
	z.object({ type: z.literal('move'), entryId: z.string().min(1), toIndex: z.number().int() }),
	z.object({ type: z.literal('remove'), entryId: z.string().min(1) }),
	/** Plays an upcoming entry right away; the entries before it stay in the queue. */
	z.object({ type: z.literal('jump'), entryId: z.string().min(1) }),
	z.object({ type: z.literal('clear') })
]);

export type PlayerAction = z.infer<typeof playerActionSchema>;
