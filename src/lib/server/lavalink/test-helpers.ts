/** Factories for Lavalink test data. Only imported by tests. */
import { nodeId, type HealthyNode, type NodeCandidate } from './node.ts';

export function candidate(host: string, overrides: Partial<NodeCandidate> = {}): NodeCandidate {
	const port = overrides.port ?? 443;
	return { id: nodeId(host, port), host, port, password: 'secret', secure: true, ...overrides };
}

export function healthyNode(
	host: string,
	overrides: { latencyMs?: number; cpuLoad?: number; sourceManagers?: string[] } = {}
): HealthyNode {
	return {
		candidate: candidate(host),
		latencyMs: overrides.latencyMs ?? 100,
		capabilities: {
			version: '4.0.0',
			sourceManagers: overrides.sourceManagers ?? ['youtube'],
			plugins: []
		},
		load: { playingPlayers: 0, cpuLoad: overrides.cpuLoad ?? 0 }
	};
}
