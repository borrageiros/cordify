import type { PageServerLoad } from './$types';
import { AppError } from '#lib/server/errors.ts';
import { logger } from '#lib/server/logger.ts';
import { getLyrics } from '#lib/server/lyrics/lyrics.ts';
import { getPlayerRegistry } from '#lib/server/player/players.ts';
import type { LyricsResult } from '#lib/types/lyrics.ts';
import { CURRENT_TRACK_DEPENDENCY } from '#lib/types/realtime.ts';

export const load: PageServerLoad = async ({ params, parent, depends }) => {
	// The layout checks access; waiting for it keeps this data behind the same check.
	await parent();
	depends(CURRENT_TRACK_DEPENDENCY);
	const current = getPlayerRegistry().get(params.guildId)?.snapshot().current ?? null;
	if (current === null) return { entryId: null, lyrics: null };

	/** Not awaited: LRCLIB can take a moment, so the page streams it in. */
	const lyrics: Promise<LyricsResult> = getLyrics()
		.find(current.track)
		.catch((error: unknown) => {
			if (!(error instanceof AppError)) throw error;
			logger.warn('lyrics lookup failed', { guildId: params.guildId, error });
			return { kind: 'unavailable' } as const;
		});
	return { entryId: current.entryId, lyrics };
};
