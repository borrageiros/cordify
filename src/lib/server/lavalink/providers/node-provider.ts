import type { NodeCandidate } from '../node.ts';

/**
 * A public list of Lavalink nodes. Add new lists by implementing this interface
 * and adding them to `NODE_PROVIDERS`.
 */
export interface NodeProvider {
	/** Short name for logs. */
	readonly name: string;
	/**
	 * Returns the v4 nodes in the list. Invalid entries are dropped, not reported as errors.
	 * @throws when the list cannot be fetched or is not in the expected format.
	 */
	fetchNodes(fetcher: typeof fetch): Promise<NodeCandidate[]>;
}
