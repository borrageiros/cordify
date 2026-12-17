/**
 * Which nodes of the pool to replace while nobody uses them, so that after days without use the
 * pool holds recently checked nodes rather than whichever ones lasted. Pure: `NodePool` applies it.
 */
import type { HealthyNode, NodeHealth } from './node.ts';
import { nodeScore } from './ranking.ts';

/** Failed health checks in a row before a node is replaced: one alone can be a network blip. */
export const RENEW_AFTER_FAILURES = 3;
/** How many times better a free node must score to replace one in the pool, so it does not flap. */
export const SWAP_SCORE_RATIO = 2;

/** Why a node is renewed. Only `BETTER_NODE_AVAILABLE` says nothing bad about the node. */
export const RENEW_REASONS = {
	UNLISTED: 'Unlisted',
	FAILING_CHECKS: 'FailingChecks',
	BETTER_NODE_AVAILABLE: 'BetterNodeAvailable'
} as const;
export type RenewReason = (typeof RENEW_REASONS)[keyof typeof RENEW_REASONS];

export interface PoolNode {
	readonly id: string;
	/** Whether no player is on it. Nodes with players are never renewed: playback would cut. */
	readonly isIdle: boolean;
}

export interface RenewalInput {
	/** Ready nodes of the pool. */
	readonly pool: readonly PoolNode[];
	/** The directory's view of a node; `undefined` when no list has it anymore. */
	readonly healthOf: (nodeId: string) => NodeHealth | undefined;
	/** Nodes that could take their place, best first. */
	readonly candidates: readonly HealthyNode[];
}

export interface Renewal {
	readonly nodeId: string;
	readonly reason: RenewReason;
}

/**
 * Idle nodes that are no longer listed, or that failed `RENEW_AFTER_FAILURES` checks in a row,
 * as many as there are candidates to replace them. When there are none, at most the worst idle
 * node, if a candidate scores `SWAP_SCORE_RATIO` times better.
 */
export function planRenewal({ pool, healthOf, candidates }: RenewalInput): Renewal[] {
	const idle = pool.filter((node) => node.isIdle);
	const broken = idle.flatMap((node): Renewal[] => {
		const health = healthOf(node.id);
		if (health === undefined) return [{ nodeId: node.id, reason: RENEW_REASONS.UNLISTED }];
		if (health.kind === 'unhealthy' && health.failures >= RENEW_AFTER_FAILURES)
			return [{ nodeId: node.id, reason: RENEW_REASONS.FAILING_CHECKS }];
		return [];
	});
	if (broken.length > 0) return broken.slice(0, candidates.length);

	const [best] = candidates;
	if (best === undefined) return [];
	const scored = idle.flatMap((node) => {
		const health = healthOf(node.id);
		return health?.kind === 'healthy' ? [{ id: node.id, score: nodeScore(health) }] : [];
	});
	const worst = scored.reduce<(typeof scored)[number] | undefined>(
		(found, node) => (found === undefined || node.score > found.score ? node : found),
		undefined
	);
	if (worst === undefined || nodeScore(best) * SWAP_SCORE_RATIO > worst.score) return [];
	return [{ nodeId: worst.id, reason: RENEW_REASONS.BETTER_NODE_AVAILABLE }];
}
