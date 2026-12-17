/**
 * Keeps the list of public Lavalink nodes and their health up to date.
 * The list is refreshed from every provider about once a day; each node is probed on its own
 * schedule: regularly while healthy, with exponential backoff while failing.
 */
import type { Logger } from '../logger.ts';
import { retryDelayMs } from './backoff.ts';
import { mergeCandidates } from './candidates.ts';
import type { HealthyNode, NodeCandidate, NodeHealth } from './node.ts';
import type { NodeProbe } from './probe.ts';
import type { NodeProvider } from './providers/node-provider.ts';
import { nodesSupporting, rankNodes } from './ranking.ts';
import type { SearchSourceName } from './search-sources.ts';

export const LIST_REFRESH_INTERVAL_MS = 24 * 60 * 60_000;
/** Delay before trying again when no provider could be read, or they returned no nodes. */
export const LIST_RETRY_INTERVAL_MS = 5 * 60_000;
export const HEALTHY_PROBE_INTERVAL_MS = 5 * 60_000;
/** How often due probes are looked for. */
export const PROBE_TICK_MS = 30_000;

export interface NodeDirectoryDeps {
	readonly providers: readonly NodeProvider[];
	readonly probe: NodeProbe;
	readonly fetcher: typeof fetch;
	readonly logger: Logger;
}

interface NodeEntry {
	readonly candidate: NodeCandidate;
	health: NodeHealth;
	nextProbeAt: number;
}

export class NodeDirectory {
	readonly #entries = new Map<string, NodeEntry>();
	#listTimer: ReturnType<typeof setTimeout> | undefined;
	#probeTimer: ReturnType<typeof setInterval> | undefined;
	#probing = false;
	#started = false;

	constructor(private readonly deps: NodeDirectoryDeps) {}

	/**
	 * Loads the list and probes every node once, then keeps both up to date in the background.
	 * Calling it again does nothing, so re-running the init hook in dev does not duplicate timers.
	 */
	async start(): Promise<void> {
		if (this.#started) return;
		this.#started = true;
		await this.#refreshAndSchedule();
		this.#probeTimer = setInterval(() => void this.probeDue(), PROBE_TICK_MS);
	}

	/** Stops all background work. */
	stop(): void {
		clearTimeout(this.#listTimer);
		clearInterval(this.#probeTimer);
	}

	/** Healthy nodes, best first. */
	getRankedNodes(): HealthyNode[] {
		const healthy = [...this.#entries.values()].flatMap((entry): HealthyNode[] =>
			entry.health.kind === 'healthy' ? [{ candidate: entry.candidate, ...entry.health }] : []
		);
		return rankNodes(healthy);
	}

	/** What the last check said about a node; `undefined` when no list has it. */
	healthOf(nodeId: string): NodeHealth | undefined {
		return this.#entries.get(nodeId)?.health;
	}

	/** Healthy nodes that can search `source`, best first. */
	getNodesFor(source: SearchSourceName): HealthyNode[] {
		return nodesSupporting(this.getRankedNodes(), source);
	}

	/**
	 * Reloads the node list from every provider. Nodes that are still listed keep their health;
	 * new ones are probed on the next tick. If every provider fails or returns nothing,
	 * the current list is kept.
	 * @returns whether the list was replaced.
	 */
	async refreshList(): Promise<boolean> {
		const { providers, fetcher, logger } = this.deps;
		const results = await Promise.allSettled(providers.map((p) => p.fetchNodes(fetcher)));

		const lists: NodeCandidate[][] = [];
		results.forEach((result, index) => {
			if (result.status === 'fulfilled') lists.push(result.value);
			else
				logger.warn('node provider failed', {
					provider: providers[index]?.name,
					error: result.reason
				});
		});

		const candidates = mergeCandidates(lists);
		if (candidates.length === 0) {
			logger.warn('no lavalink nodes found, keeping the current list', {
				kept: this.#entries.size
			});
			return false;
		}

		const previous = new Map(this.#entries);
		this.#entries.clear();
		for (const candidate of candidates) {
			const known = previous.get(candidate.id);
			this.#entries.set(
				candidate.id,
				known ?? { candidate, health: { kind: 'unchecked' }, nextProbeAt: 0 }
			);
		}
		logger.info('lavalink node list refreshed', { nodes: candidates.length });
		return true;
	}

	/** Probes every node whose next check is due. Overlapping calls are skipped. */
	async probeDue(): Promise<void> {
		if (this.#probing) return;
		this.#probing = true;
		try {
			const now = Date.now();
			const due = [...this.#entries.values()].filter((entry) => entry.nextProbeAt <= now);
			await Promise.all(due.map((entry) => this.#probe(entry)));
		} finally {
			this.#probing = false;
		}
	}

	async #probe(entry: NodeEntry): Promise<void> {
		const result = await this.deps.probe(entry.candidate);
		const { logger } = this.deps;
		const wasHealthy = entry.health.kind === 'healthy';

		if (result.kind === 'healthy') {
			if (!wasHealthy) logger.info('lavalink node healthy', { node: entry.candidate.id });
			entry.health = result;
			entry.nextProbeAt = Date.now() + HEALTHY_PROBE_INTERVAL_MS;
			return;
		}

		const failures = entry.health.kind === 'unhealthy' ? entry.health.failures + 1 : 1;
		const context = { node: entry.candidate.id, failures, reason: result.reason };
		if (wasHealthy) logger.warn('lavalink node down', context);
		else logger.debug('lavalink node unreachable', context);
		entry.health = { kind: 'unhealthy', failures, reason: result.reason };
		entry.nextProbeAt = Date.now() + retryDelayMs(failures);
	}

	async #refreshAndSchedule(): Promise<void> {
		const replaced = await this.refreshList();
		await this.probeDue();
		this.#logSummary();

		const delay = replaced ? LIST_REFRESH_INTERVAL_MS : LIST_RETRY_INTERVAL_MS;
		this.#listTimer = setTimeout(() => void this.#refreshAndSchedule(), delay);
	}

	#logSummary(): void {
		const healthy = this.getRankedNodes();
		if (healthy.length === 0) {
			this.deps.logger.error('no healthy lavalink nodes available', { nodes: this.#entries.size });
			return;
		}
		this.deps.logger.info('lavalink nodes checked', {
			healthy: healthy.length,
			total: this.#entries.size,
			best: healthy[0]?.candidate.id
		});
	}
}
