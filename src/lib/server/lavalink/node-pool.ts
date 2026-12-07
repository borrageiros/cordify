/**
 * Keeps a few of the best public nodes connected to the `lavalink-client` manager, replacing
 * the ones the library gives up on.
 */
import type { LavalinkManager, LavalinkNode } from 'lavalink-client';
import type { Logger } from '../logger.ts';
import type { NodeDirectory } from './node-directory.ts';

/** Nodes kept connected at once: enough to fail over without loading every public node. */
export const TARGET_NODE_COUNT = 3;
export const FILL_INTERVAL_MS = 5 * 60_000;
const NODE_RETRY_AMOUNT = 3;
const NODE_RETRY_DELAY_MS = 5_000;
const NODE_REQUEST_TIMEOUT_MS = 10_000;

export interface BotIdentity {
	readonly id: string;
	readonly username: string;
}

export class NodePool {
	#timer: ReturnType<typeof setInterval> | undefined;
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
		this.#timer = setInterval(() => void this.fill(), FILL_INTERVAL_MS);
	}

	/** Disconnects every node. Nodes are not replaced afterwards. */
	stop(): void {
		this.#stopped = true;
		clearInterval(this.#timer);
		for (const node of [...this.manager.nodeManager.nodes.values()]) {
			node.destroy('ShuttingDown', true, false);
		}
	}

	/** Connected nodes, best first according to the directory's ranking. */
	connectedNodes(): LavalinkNode[] {
		const ranking = this.directory.getRankedNodes().map((node) => node.candidate.id);
		const rank = (node: LavalinkNode): number => {
			const index = ranking.indexOf(node.id);
			return index === -1 ? ranking.length : index;
		};
		return [...this.manager.nodeManager.nodes.values()]
			.filter((node) => node.connected)
			.sort((a, b) => rank(a) - rank(b));
	}

	/**
	 * Adds the best healthy nodes not in the manager yet, up to `TARGET_NODE_COUNT`, and connects
	 * them. Starts the manager the first time at least one node is there.
	 */
	async fill(): Promise<void> {
		if (this.#stopped) return;
		const { nodes } = this.manager.nodeManager;
		const added = this.directory
			.getRankedNodes()
			.filter((node) => !nodes.has(node.candidate.id))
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
					requestSignalTimeoutMS: NODE_REQUEST_TIMEOUT_MS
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
			if (this.#stopped) return;
			this.log.warn('lavalink node removed', { node: node.id, reason });
			void this.fill();
		});
	}
}
