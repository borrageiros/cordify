import { z } from 'zod';
import type { NodeCandidate, NodeCapabilities, NodeLoad } from './node.ts';

const PROBE_TIMEOUT_MS = 5_000;

const infoSchema = z.object({
	version: z.object({ semver: z.string() }),
	sourceManagers: z.array(z.string()),
	plugins: z.array(z.object({ name: z.string() }))
});

const statsSchema = z.object({
	playingPlayers: z.number().int().nonnegative(),
	cpu: z.object({ lavalinkLoad: z.number().min(0) })
});

export type ProbeResult =
	| {
			readonly kind: 'healthy';
			readonly latencyMs: number;
			readonly capabilities: NodeCapabilities;
			readonly load: NodeLoad;
	  }
	| { readonly kind: 'unhealthy'; readonly reason: string };

export type NodeProbe = (candidate: NodeCandidate) => Promise<ProbeResult>;

function baseUrl(node: NodeCandidate): string {
	return `${node.secure ? 'https' : 'http'}://${node.host}:${String(node.port)}`;
}

async function getJson(fetcher: typeof fetch, node: NodeCandidate, path: string): Promise<unknown> {
	const response = await fetcher(`${baseUrl(node)}${path}`, {
		headers: { Authorization: node.password },
		signal: AbortSignal.timeout(PROBE_TIMEOUT_MS)
	});
	if (!response.ok) throw new Error(`${path} responded ${String(response.status)}`);
	return response.json();
}

/**
 * Creates a probe that checks a node through `GET /v4/info` and `GET /v4/stats`.
 * A node counts as healthy only if both answer in time with the expected shape, which also
 * filters out servers that do not speak the Lavalink v4 API. Latency is that of `/v4/info`.
 */
export function createNodeProbe(fetcher: typeof fetch): NodeProbe {
	return async (node) => {
		try {
			const startedAt = performance.now();
			const [info, stats] = await Promise.all([
				getJson(fetcher, node, '/v4/info').then((body) => {
					const latencyMs = Math.round(performance.now() - startedAt);
					return { latencyMs, info: infoSchema.parse(body) };
				}),
				getJson(fetcher, node, '/v4/stats').then((body) => statsSchema.parse(body))
			]);

			return {
				kind: 'healthy',
				latencyMs: info.latencyMs,
				capabilities: {
					version: info.info.version.semver,
					sourceManagers: info.info.sourceManagers,
					plugins: info.info.plugins.map((plugin) => plugin.name)
				},
				load: { playingPlayers: stats.playingPlayers, cpuLoad: stats.cpu.lavalinkLoad }
			};
		} catch (error) {
			return { kind: 'unhealthy', reason: error instanceof Error ? error.message : String(error) };
		}
	};
}
