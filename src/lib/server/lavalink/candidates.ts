import type { NodeCandidate } from './node.ts';

/**
 * Merges candidates from several lists into one, without duplicates.
 * The same id appearing twice keeps the first one. A host listed both with and without TLS
 * is usually the same node behind a proxy, so only its secure entries are kept.
 */
export function mergeCandidates(lists: readonly (readonly NodeCandidate[])[]): NodeCandidate[] {
	const byId = new Map<string, NodeCandidate>();
	for (const candidate of lists.flat()) {
		if (!byId.has(candidate.id)) byId.set(candidate.id, candidate);
	}

	const unique = [...byId.values()];
	const secureHosts = new Set(unique.filter((node) => node.secure).map((node) => node.host));
	return unique.filter((node) => node.secure || !secureHosts.has(node.host));
}
