/**
 * Keeps a few of the best public nodes connected to the `lavalink-client` manager, replacing
 * the ones the library gives up on, those stuck without connecting, and those that cannot play.
 * While nobody uses them, it also renews those that stopped passing health checks.
 */
import type { LavalinkManager, LavalinkNode } from 'lavalink-client';
import type { Logger } from '../logger.ts';
import { abortConnection, isNodeReady } from './node-connection.ts';
import type { NodeDirectory } from './node-directory.ts';
import type { HealthyNode } from './node.ts';
import { planRenewal, RENEW_REASONS } from './node-renewal.ts';
import { NodeReputation } from './node-reputation.ts';

/** Nodes kept connected at once: enough to fail over without loading every public node. */
export const TARGET_NODE_COUNT = 3;
/** How often missing nodes are added and idle ones renewed; health checks run as often. */
export const FILL_INTERVAL_MS = 5 * 60_000;
/** How often nodes stuck without connecting are looked for. */
export const WATCH_INTERVAL_MS = 15_000;
/**
 * Time a node may go without being ready before it is replaced. The library waits forever for a
 * node that accepts the connection but never answers. Longer than its own retries take.
 */
export const NOT_READY_LIMIT_MS = 60_000;
const NODE_RETRY_AMOUNT = 3;
const NODE_RETRY_DELAY_MS = 5_000;
const NODE_REQUEST_TIMEOUT_MS = 10_000;

export interface BotIdentity {
	readonly id: string;
	readonly username: string;
}

export class NodePool {
	#fillTimer: ReturnType<typeof setInterval> | undefined;
	#watchTimer: ReturnType<typeof setInterval> | undefined;
	readonly #reputation = new NodeReputation();
	/** When each node that is not ready was first seen that way. */
	readonly #notReadySince = new Map<LavalinkNode, number>();
	/** Nodes on their way out, while the library moves their players. */
	readonly #evicting = new Set<LavalinkNode>();
	#bot: BotIdentity | undefined;
	#stopped = false;

	constructor(
		private readonly manager: LavalinkManager,
		private readonly directory: NodeDirectory,
		private readonly log: Logger
	) {}

	/** Connects the best nodes and starts the manager. Call once the bot is logged in. */
	async start(bot: BotIdentity): Promise<void> {
		this.#bot = bot;
		this.#listen();
		await this.fill();
		this.#fillTimer = setInterval(() => {
			this.#renew();
			void this.fill();
		}, FILL_INTERVAL_MS);
		this.#watchTimer = setInterval(() => {
			this.#evictStuck();
		}, WATCH_INTERVAL_MS);
	}

	/** Disconnects every node. Nodes are not replaced afterwards. */
	stop(): void {
		this.#stopped = true;
		clearInterval(this.#fillTimer);
		clearInterval(this.#watchTimer);
		for (const node of [...this.manager.nodeManager.nodes.values()]) {
			abortConnection(node);
			node.destroy('ShuttingDown', true, false);
		}
	}

	/** Nodes ready to be used, best first according to the directory's ranking. */
	connectedNodes(): LavalinkNode[] {
		const ranking = this.directory.getRankedNodes().map((node) => node.candidate.id);
		const rank = (node: LavalinkNode): number => {
			const index = ranking.indexOf(node.id);
			return index === -1 ? ranking.length : index;
		};
		return [...this.manager.nodeManager.nodes.values()]
			.filter((node) => isNodeReady(node) && !this.#evicting.has(node))
			.sort((a, b) => rank(a) - rank(b));
	}

	/** The best ready node other than `node` that can play tracks from `sourceName`, if any. */
	alternativeTo(node: LavalinkNode, sourceName: string): LavalinkNode | undefined {
		return this.connectedNodes().find(
			(other) => other.id !== node.id && other.info?.sourceManagers.includes(sourceName) === true
		);
	}

	/** Removes a node that does not work. Its players move to another one, and it is replaced. */
	evict(node: LavalinkNode, reason: string): void {
		if (this.#isGone(node)) return;
		this.#evicting.add(node);
		// Disconnected first, so the library does not wait for it while moving the players.
		abortConnection(node);
		node.destroy(reason, true, true);
	}

	/**
	 * Reports that `node` could not play a track that another node did play. A node that does it
	 * with several tracks is evicted.
	 */
	blame(node: LavalinkNode, trackId: string): void {
		if (this.#reputation.blame(node.id, trackId)) this.evict(node, 'CannotPlay');
	}

	/**
	 * Adds the best healthy nodes not in the manager yet, up to `TARGET_NODE_COUNT`, and connects
	 * them. Nodes that failed recently are used only when there would be none otherwise. Starts the manager the first time at least one node is there.
	 */
	async fill(): Promise<void> {
		if (this.#stopped) return;
		const { nodes } = this.manager.nodeManager;
		const available = this.directory
			.getRankedNodes()
			.filter((node) => !nodes.has(node.candidate.id));
		const trusted = this.#candidates();
		const added = (nodes.size === 0 && trusted.length === 0 ? available : trusted)
			.slice(0, Math.max(TARGET_NODE_COUNT - nodes.size, 0))
			.map(({ candidate }) =>
				this.manager.nodeManager.createNode({
					id: candidate.id,
					host: candidate.host,
					port: candidate.port,
					authorization: candidate.password,
					secure: candidate.secure,
					retryAmount: NODE_RETRY_AMOUNT,
					retryDelay: NODE_RETRY_DELAY_MS,
					requestSignalTimeoutMS: NODE_REQUEST_TIMEOUT_MS,
					// Otherwise the library closes the socket with an invalid code when a node connects
					// but its info cannot be read, and that error is not caught and ends the process.
					closeOnError: false
				})
			);

		if (nodes.size === 0) {
			this.log.error('no lavalink node to connect to');
			return;
		}
		if (!this.manager.initiated) {
			// `init` connects every node in the manager; it stays uninitiated if none connects.
			if (this.#bot !== undefined) await this.manager.init({ ...this.#bot });
			return;
		}
		for (const node of added) node.connect();
	}

	#listen(): void {
		const events = this.manager.nodeManager;
		events.on('connect', (node) => {
			this.log.info('lavalink node connected', { node: node.id });
		});
		events.on('disconnect', (node, reason) => {
			this.log.warn('lavalink node disconnected', { node: node.id, reason: reason.reason });
		});
		events.on('error', (node, error) => {
			this.log.debug('lavalink node error', { node: node.id, error });
		});
		events.on('destroy', (node, reason) => {
			this.#evicting.delete(node);
			this.#notReadySince.delete(node);
			if (this.#stopped) return;
			this.log.warn('lavalink node removed', { node: node.id, reason });
			// A node replaced by a better one did nothing wrong, and may come back.
			if (reason !== RENEW_REASONS.BETTER_NODE_AVAILABLE) this.#reputation.suspend(node.id);
			// The library removes the node from its list right after this event; before that, it
			// would still take up its place.
			queueMicrotask(() => void this.fill());
		});
		// A request in progress when a node is removed can make the library reconnect to it later.
		// The timer it has to cancel is set right after this event.
		events.on('reconnectinprogress', (node) => {
			queueMicrotask(() => {
				if (this.#isGone(node)) abortConnection(node);
			});
		});
	}

	/** Whether the node was removed, or is being removed. */
	#isGone(node: LavalinkNode): boolean {
		return this.#evicting.has(node) || this.manager.nodeManager.nodes.get(node.id) !== node;
	}

	/** Healthy nodes not in the manager and not suspended, best first. */
	#candidates(): HealthyNode[] {
		const { nodes } = this.manager.nodeManager;
		return this.directory
			.getRankedNodes()
			.filter(
				({ candidate }) => !nodes.has(candidate.id) && !this.#reputation.isSuspended(candidate.id)
			);
	}

	/** Replaces idle nodes that stopped passing health checks, or a much worse one (`planRenewal`). */
	#renew(): void {
		const ready = this.connectedNodes();
		const busy = new Set([...this.manager.players.values()].map((player) => player.node.id));
		const renewals = planRenewal({
			pool: ready.map((node) => ({ id: node.id, isIdle: !busy.has(node.id) })),
			healthOf: (nodeId) => this.directory.healthOf(nodeId),
			candidates: this.#candidates()
		});
		for (const { nodeId, reason } of renewals) {
			const node = ready.find((other) => other.id === nodeId);
			if (node !== undefined) this.evict(node, reason);
		}
	}

	#evictStuck(): void {
		const now = Date.now();
		for (const node of [...this.manager.nodeManager.nodes.values()]) {
			if (isNodeReady(node)) {
				this.#notReadySince.delete(node);
				continue;
			}
			const since = this.#notReadySince.get(node) ?? now;
			this.#notReadySince.set(node, since);
			if (now - since >= NOT_READY_LIMIT_MS) this.evict(node, 'NotReady');
		}
	}
}
