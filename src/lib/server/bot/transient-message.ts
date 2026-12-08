/**
 * Bot messages that only matter for a moment (a notice that a song was skipped, where a track
 * was queued, a track that failed) are deleted after a while, so channels do not fill up with
 * them. Timers live in memory: a restart leaves the pending ones in the channel.
 */
import type { LogContext, Logger } from '../logger.ts';

/** How long a one-line notice of a control (skip, pause, volume...) stays. */
export const NOTICE_LIFETIME_MS = 15_000;
/** How long the "added to the queue" reply of `/play` stays: it says when the track will play. */
export const QUEUED_LIFETIME_MS = 30_000;
/** How long the announcement of a track that could not be played stays. */
export const FAILURE_LIFETIME_MS = 30_000;

/**
 * Runs `remove` after `lifetimeMs`. A failure (the message is already gone, the bot lost access,
 * the interaction expired) is logged, since nothing else can be done about it.
 */
export function deleteLater(
	remove: () => Promise<unknown>,
	lifetimeMs: number,
	log: Logger,
	context: LogContext
): void {
	const timer = setTimeout(() => {
		remove().catch((error: unknown) => {
			log.warn('could not delete a transient message', { ...context, error });
		});
	}, lifetimeMs);
	// A pending deletion must not keep the process alive on shutdown.
	timer.unref();
}
