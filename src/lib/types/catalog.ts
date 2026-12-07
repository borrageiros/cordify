/** Tracks as the web receives them: with the reference it must use to act on them. */
import { z } from 'zod';
import { trackSchema } from './player.ts';

export const catalogTrackSchema = z.object({
	/** Opaque reference issued by the server. The web never sends a track's data back. */
	id: z.string().min(1),
	track: trackSchema
});
export type CatalogTrack = z.infer<typeof catalogTrackSchema>;
