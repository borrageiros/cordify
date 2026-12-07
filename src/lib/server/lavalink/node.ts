/** Types that describe Lavalink nodes, from discovery to health checks. */

/** A node found in a public list, not yet checked. */
export interface NodeCandidate {
	/** `host:port`, unique among candidates. */
	readonly id: string;
	readonly host: string;
	readonly port: number;
	/** Secret: never log it and never send it to the client. */
	readonly password: string;
	readonly secure: boolean;
}

/** What a node can do, as reported by `GET /v4/info`. */
export interface NodeCapabilities {
	readonly version: string;
	readonly sourceManagers: readonly string[];
	readonly plugins: readonly string[];
}

/** How busy a node is, as reported by `GET /v4/stats`. */
export interface NodeLoad {
	readonly playingPlayers: number;
	/** CPU used by Lavalink, from 0 to 1. */
	readonly cpuLoad: number;
}

export type NodeHealth =
	| { readonly kind: 'unchecked' }
	| {
			readonly kind: 'healthy';
			readonly latencyMs: number;
			readonly capabilities: NodeCapabilities;
			readonly load: NodeLoad;
	  }
	| { readonly kind: 'unhealthy'; readonly failures: number; readonly reason: string };

/** A node that passed its last health check. */
export interface HealthyNode {
	readonly candidate: NodeCandidate;
	readonly latencyMs: number;
	readonly capabilities: NodeCapabilities;
	readonly load: NodeLoad;
}

/** Builds the unique id of a node. */
export function nodeId(host: string, port: number): string {
	return `${host}:${String(port)}`;
}
