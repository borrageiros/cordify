/** Events streamed to the web over SSE for one guild. */
import { z } from 'zod';
import { playerSnapshotSchema, queuePositionSchema, requesterSchema } from './player.ts';

export const guildEventSchema = z.discriminatedUnion('type', [
	/**
	 * The full player state; `null` when the bot is not in a voice channel there. The channel's
	 * name comes along, since the snapshot only has its id; `null` without a player, or when the
	 * gateway cache does not know the channel.
	 */
	z.object({
		type: z.literal('state'),
		snapshot: playerSnapshotSchema.nullable(),
		voiceChannelName: z.string().nullable()
	}),
	z.object({ type: z.literal('trackFailed'), title: z.string() }),
	/** Someone added songs: the first one's title, and how many there were. */
	z.object({
		type: z.literal('tracksAdded'),
		requester: requesterSchema,
		title: z.string(),
		count: z.number().int().positive(),
		position: queuePositionSchema
	})
]);

export type GuildEvent = z.infer<typeof guildEventSchema>;

/** Load dependency of a guild's history; the web invalidates it when a new track starts. */
export const GUILD_HISTORY_DEPENDENCY = 'app:guild-history';

/** Load dependency of what the current track is; invalidated with the history, on a new track. */
export const CURRENT_TRACK_DEPENDENCY = 'app:current-track';
