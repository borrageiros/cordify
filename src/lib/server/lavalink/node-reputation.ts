/** How long a node that failed stays out of the pool while there are others to use. */
export const SUSPENSION_MS = 15 * 60_000;
/** Different tracks a node must fail to play, within `BLAME_WINDOW_MS`, to be considered broken. */
export const BLAME_LIMIT = 2;
export const BLAME_WINDOW_MS = 30 * 60_000;

/**
 * Remembers which nodes failed recently. Health checks only see whether a node answers: one that
 * drops its connections, or answers but cannot play, still looks healthy to them.
 */
export class NodeReputation {
	readonly #suspendedUntil = new Map<string, number>();
	/** Per node, the tracks it failed to play and when. */
	readonly #blames = new Map<string, Map<string, number>>();

	/** Keeps the node out for `SUSPENSION_MS`, and forgets its failed tracks. */
	suspend(nodeId: string): void {
		this.#suspendedUntil.set(nodeId, Date.now() + SUSPENSION_MS);
		this.#blames.delete(nodeId);
	}

	isSuspended(nodeId: string): boolean {
		return (this.#suspendedUntil.get(nodeId) ?? 0) > Date.now();
	}

	/**
	 * Records that the node could not play a track that another node did play.
	 * @returns whether the node has reached `BLAME_LIMIT`.
	 */
	blame(nodeId: string, trackId: string): boolean {
		const now = Date.now();
		const recent = [...(this.#blames.get(nodeId) ?? [])].filter(
			([, at]) => now - at < BLAME_WINDOW_MS
		);
		const blames = new Map(recent).set(trackId, now);
		this.#blames.set(nodeId, blames);
		return blames.size >= BLAME_LIMIT;
	}
}
