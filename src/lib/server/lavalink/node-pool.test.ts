import { LavalinkNode, type LavalinkManager } from 'lavalink-client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLavalinkManager } from './lavalink-manager.ts';
import { NodeDirectory } from './node-directory.ts';
import {
	FILL_INTERVAL_MS,
	NodePool,
	NOT_READY_LIMIT_MS,
	TARGET_NODE_COUNT,
	WATCH_INTERVAL_MS
} from './node-pool.ts';
import { candidate, healthyNode, makeReady, silentLogger } from './test-helpers.ts';

/** Nodes are ranked in this order: the first ones are faster. */
const HOSTS = ['a', 'b', 'c', 'd', 'e'];

/**
 * Starts a pool over healthy nodes. Hosts added to `down` fail their health checks from then on.
 */
async function startPool(
	hosts = HOSTS,
	down = new Set<string>()
): Promise<{ pool: NodePool; manager: LavalinkManager; ids: () => string[] }> {
	const directory = new NodeDirectory({
		providers: [
			{ name: 'test', fetchNodes: () => Promise.resolve(hosts.map((host) => candidate(host))) }
		],
		probe: ({ host }) =>
			Promise.resolve(
				down.has(host)
					? { kind: 'unhealthy', reason: 'down' }
					: { kind: 'healthy', ...healthyNode(host, { latencyMs: 10 * (hosts.indexOf(host) + 1) }) }
			),
		fetcher: fetch,
		logger: silentLogger
	});
	await directory.start();
	const manager = createLavalinkManager({ clientId: '1', sendToShard: () => undefined });
	const pool = new NodePool(manager, directory, silentLogger);
	await pool.start({ id: '1', username: 'bot' });
	return { pool, manager, ids: () => [...manager.nodeManager.nodes.keys()] };
}

function nodeOf(manager: LavalinkManager, host: string): LavalinkNode {
	const node = manager.nodeManager.nodes.get(`${host}:443`);
	if (node === undefined) throw new Error(`no node ${host}`);
	return node;
}

beforeEach(() => {
	vi.useFakeTimers();
	// Nodes never connect by themselves, like one that accepts the connection and never answers.
	vi.spyOn(LavalinkNode.prototype, 'connect').mockReturnValue(undefined);
});
afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
});

describe('NodePool', () => {
	it('replaces nodes that get stuck without connecting', async () => {
		const { manager, ids } = await startPool();
		makeReady(nodeOf(manager, 'a'));

		await vi.advanceTimersByTimeAsync(NOT_READY_LIMIT_MS + WATCH_INTERVAL_MS);

		expect(ids()).toEqual(['a:443', 'd:443', 'e:443']);
	});

	it('does not use a connected node whose info could not be read, and replaces it', async () => {
		const { pool, manager, ids } = await startPool();
		for (const host of ['a', 'b', 'c']) makeReady(nodeOf(manager, host));
		nodeOf(manager, 'a').info = null;

		expect(pool.connectedNodes().map((node) => node.id)).toEqual(['b:443', 'c:443']);
		await vi.advanceTimersByTimeAsync(NOT_READY_LIMIT_MS + WATCH_INTERVAL_MS);
		expect(ids()).toEqual(['b:443', 'c:443', 'd:443']);
	});

	it('keeps a node that reconnects in time', async () => {
		const { manager, ids } = await startPool(['a']);
		await vi.advanceTimersByTimeAsync(NOT_READY_LIMIT_MS - WATCH_INTERVAL_MS);
		const node = nodeOf(manager, 'a');
		makeReady(node);

		await vi.advanceTimersByTimeAsync(NOT_READY_LIMIT_MS * 2);
		expect(ids()).toEqual(['a:443']);
		expect(nodeOf(manager, 'a')).toBe(node);
	});

	it('replaces a node the library gives up on right away, with a different one', async () => {
		const { manager, ids } = await startPool();
		nodeOf(manager, 'a').destroy('NodeReconnectFail');
		await vi.advanceTimersByTimeAsync(0);

		expect(ids()).toHaveLength(TARGET_NODE_COUNT);
		expect(ids()).toEqual(['b:443', 'c:443', 'd:443']);
	});

	it('goes back to nodes that failed when there are no others', async () => {
		const { manager, ids } = await startPool(['a']);
		nodeOf(manager, 'a').destroy('NodeReconnectFail');
		await vi.advanceTimersByTimeAsync(0);

		expect(ids()).toEqual(['a:443']);
	});

	it('evicts a node blamed for several tracks, cutting its connection', async () => {
		const { pool, manager, ids } = await startPool();
		const node = nodeOf(manager, 'a');
		const socket = makeReady(node);

		pool.blame(node, 'track 1');
		expect(ids()).toContain('a:443');
		pool.blame(node, 'track 2');
		await vi.advanceTimersByTimeAsync(0);

		expect(ids()).toEqual(['b:443', 'c:443', 'd:443']);
		expect(socket.terminate).toHaveBeenCalledOnce();
	});

	it('does not let a removed node reconnect', async () => {
		const { manager } = await startPool();
		const node = nodeOf(manager, 'a');
		node.destroy('NodeReconnectFail');
		const socket = makeReady(node);
		// The library announces it when a request that was in progress fails.
		manager.nodeManager.emit('reconnectinprogress', node);
		await vi.advanceTimersByTimeAsync(0);

		expect(socket.terminate).toHaveBeenCalledOnce();
	});

	it('finds another ready node that supports the source', async () => {
		const { pool, manager } = await startPool();
		const node = nodeOf(manager, 'a');
		makeReady(node);
		expect(pool.alternativeTo(node, 'youtube')).toBeUndefined();

		makeReady(nodeOf(manager, 'c'));
		expect(pool.alternativeTo(node, 'youtube')?.id).toBe('c:443');
		expect(pool.alternativeTo(node, 'deezer')).toBeUndefined();
	});

	it('renews an idle node that keeps failing its health checks, but not one in use', async () => {
		vi.spyOn(LavalinkNode.prototype, 'connect').mockImplementation(function (this: LavalinkNode) {
			makeReady(this);
		});
		const down = new Set<string>();
		const { manager, ids } = await startPool(HOSTS, down);
		manager.createPlayer({ guildId: '9', voiceChannelId: '8', node: 'b:443' });
		down.add('a').add('b');

		await vi.advanceTimersByTimeAsync(3 * FILL_INTERVAL_MS);

		expect(ids()).toEqual(['b:443', 'c:443', 'd:443']);
	});
});
