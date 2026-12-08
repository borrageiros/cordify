import { getDatabase, getTrackStore } from '../db/db.ts';
import { logger } from '../logger.ts';
import { getPlayerRegistry } from '../player/players.ts';
import { singleton } from '../singleton.ts';
import { HistoryRecorder } from './history-recorder.ts';
import { HistoryRepository } from './history-repository.ts';
import { DAY_MS, PlayStats } from './play-stats.ts';

/** Plays older than this are deleted, so the file does not grow forever. */
export const HISTORY_RETENTION_MS = 365 * DAY_MS;
const PRUNE_INTERVAL_MS = DAY_MS;

/** The app-wide play history. */
export function getHistory(): HistoryRepository {
	return singleton('history', () => new HistoryRepository(getDatabase(), getTrackStore(), logger));
}

/** Statistics over the play history, for the admin panel and the stats pages. */
export function getPlayStats(): PlayStats {
	return singleton('playStats', () => new PlayStats(getDatabase(), logger));
}

/**
 * Starts recording every play, and prunes old plays now and once a day. Call it at startup,
 * before any player exists, so it watches all of them.
 */
export function startHistory(): void {
	singleton('historyRecorder', () => {
		const history = getHistory();
		const prune = (): void => {
			try {
				const deleted = history.prune(Date.now() - HISTORY_RETENTION_MS);
				if (deleted > 0) logger.info('pruned old plays', { deleted });
			} catch (error) {
				logger.error('could not prune history', { error });
			}
		};
		prune();
		// unref: pruning must not keep the process alive on shutdown.
		setInterval(prune, PRUNE_INTERVAL_MS).unref();
		return new HistoryRecorder(getPlayerRegistry(), history, logger);
	});
}
