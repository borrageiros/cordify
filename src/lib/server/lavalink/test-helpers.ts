/** Factories for Lavalink test data. Only imported by tests. */
import type { LavalinkNode } from 'lavalink-client';
import { vi, type Mock } from 'vitest';
import { createLogger, type Logger } from '../logger.ts';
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

/**
 * Makes a real library node look connected, without a network.
 * @returns the fake socket, to check whether it is cut.
 */
export function makeReady(node: LavalinkNode): { terminate: Mock } {
	const socket = {
		readyState: WebSocket.OPEN,
		close: vi.fn(),
		terminate: vi.fn(),
		on: vi.fn(),
		removeAllListeners: vi.fn()
	};
	Object.assign(node, { socket, sessionId: 'session', info: { sourceManagers: ['youtube'] } });
	return socket;
}

/** A logger that writes nothing. */
export const silentLogger: Logger = createLogger('error', () => undefined);
