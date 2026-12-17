import type { HealthyNode } from './node.ts';
import type { SearchSourceName } from './search-sources.ts';

/**
 * Lower is better: latency weighted by CPU load, so a fast but saturated node
 * loses to a slightly slower idle one.
 */
export function nodeScore(node: Pick<HealthyNode, 'latencyMs' | 'load'>): number {
	return node.latencyMs * (1 + Math.min(node.load.cpuLoad, 1));
}

/** Sorts nodes from best to worst. Ties are broken by id so the order is stable. */
export function rankNodes(nodes: readonly HealthyNode[]): HealthyNode[] {
	return nodes.toSorted(
		(a, b) => nodeScore(a) - nodeScore(b) || a.candidate.id.localeCompare(b.candidate.id)
	);
}

/** Returns the ranked nodes that can search `source`, best first. */
export function nodesSupporting(
	ranked: readonly HealthyNode[],
	source: SearchSourceName
): HealthyNode[] {
	return ranked.filter((node) => node.capabilities.sourceManagers.includes(source));
}
