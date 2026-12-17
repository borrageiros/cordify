import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLogger } from '../logger.ts';
import { BASE_RETRY_DELAY_MS } from './backoff.ts';
import type { NodeCandidate } from './node.ts';
import {
	HEALTHY_PROBE_INTERVAL_MS,
	LIST_REFRESH_INTERVAL_MS,
	LIST_RETRY_INTERVAL_MS,
	NodeDirectory
} from './node-directory.ts';
import type { ProbeResult } from './probe.ts';
import type { NodeProvider } from './providers/node-provider.ts';
import { candidate } from './test-helpers.ts';

const silentLogger = createLogger('error', () => undefined);

function healthy(sourceManagers: string[] = ['youtube'], latencyMs = 100): ProbeResult {
	return {
		kind: 'healthy',
		latencyMs,
		capabilities: { version: '4.0.0', sourceManagers, plugins: [] },
		load: { playingPlayers: 0, cpuLoad: 0 }
	};
}

const unhealthy: ProbeResult = { kind: 'unhealthy', reason: 'down' };

function provider(fetchNodes: () => Promise<NodeCandidate[]>): NodeProvider {
	return { name: 'test', fetchNodes };
}

/** A provider whose calls can be counted. */
function countedProvider(fetchNodes: () => Promise<NodeCandidate[]>): {
	source: NodeProvider;
	calls: ReturnType<typeof vi.fn>;
} {
	const calls = vi.fn(fetchNodes);
	return { source: { name: 'test', fetchNodes: calls }, calls };
}

function createDirectory(
	providers: NodeProvider[],
	probe: (node: NodeCandidate) => ProbeResult
): { directory: NodeDirectory; probe: ReturnType<typeof vi.fn> } {
	const probeFn = vi.fn((node: NodeCandidate) => Promise.resolve(probe(node)));
	const directory = new NodeDirectory({
		providers,
		probe: probeFn,
		fetcher: vi.fn(),
		logger: silentLogger
	});
	return { directory, probe: probeFn };
}

const hosts = (directory: NodeDirectory): string[] =>
	directory.getRankedNodes().map((node) => node.candidate.host);

describe('NodeDirectory', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('lists only healthy nodes, best first', async () => {
		const nodes = [candidate('slow'), candidate('down'), candidate('fast')];
		const latency: Record<string, number> = { slow: 300, fast: 50 };
		const { directory } = createDirectory([provider(() => Promise.resolve(nodes))], (node) =>
			node.host === 'down' ? unhealthy : healthy(['youtube'], latency[node.host])
		);

		await directory.refreshList();
		await directory.probeDue();

		expect(hosts(directory)).toEqual(['fast', 'slow']);
	});

	it('returns only nodes that support the requested source', async () => {
		const nodes = [candidate('yt'), candidate('both')];
		const { directory } = createDirectory([provider(() => Promise.resolve(nodes))], (node) =>
			healthy(node.host === 'both' ? ['youtube', 'spotify'] : ['youtube'])
		);

		await directory.refreshList();
		await directory.probeDue();

		expect(directory.getNodesFor('spotify').map((node) => node.candidate.host)).toEqual(['both']);
	});

	it('keeps the current list when every provider fails', async () => {
		let fail = false;
		const source = provider(() =>
			fail ? Promise.reject(new Error('offline')) : Promise.resolve([candidate('a')])
		);
		const { directory } = createDirectory([source], () => healthy());

		await directory.refreshList();
		await directory.probeDue();
		fail = true;

		await expect(directory.refreshList()).resolves.toBe(false);
		expect(hosts(directory)).toEqual(['a']);
	});

	it('keeps the health of nodes that are still listed and drops the others', async () => {
		let listed = [candidate('a'), candidate('b')];
		const { directory, probe } = createDirectory([provider(() => Promise.resolve(listed))], () =>
			healthy()
		);

		await directory.refreshList();
		await directory.probeDue();
		listed = [candidate('a')];
		await directory.refreshList();

		expect(hosts(directory)).toEqual(['a']);
		await directory.probeDue();
		expect(probe).toHaveBeenCalledTimes(2);
	});

	it('waits for the backoff delay before probing a failing node again', async () => {
		const { directory, probe } = createDirectory(
			[provider(() => Promise.resolve([candidate('a')]))],
			() => unhealthy
		);
		await directory.refreshList();
		await directory.probeDue();

		vi.advanceTimersByTime(BASE_RETRY_DELAY_MS - 1);
		await directory.probeDue();
		expect(probe).toHaveBeenCalledTimes(1);

		vi.advanceTimersByTime(1);
		await directory.probeDue();
		expect(probe).toHaveBeenCalledTimes(2);
	});

	it('probes healthy nodes again after the regular interval', async () => {
		const { directory, probe } = createDirectory(
			[provider(() => Promise.resolve([candidate('a')]))],
			() => healthy()
		);
		await directory.refreshList();
		await directory.probeDue();

		vi.advanceTimersByTime(HEALTHY_PROBE_INTERVAL_MS);
		await directory.probeDue();

		expect(probe).toHaveBeenCalledTimes(2);
	});

	it('retries the list soon when no nodes were found, and daily once it has them', async () => {
		let listed: NodeCandidate[] = [];
		const { source, calls } = countedProvider(() => Promise.resolve(listed));
		const { directory } = createDirectory([source], () => healthy());

		await directory.start();
		expect(calls).toHaveBeenCalledTimes(1);

		listed = [candidate('a')];
		await vi.advanceTimersByTimeAsync(LIST_RETRY_INTERVAL_MS);
		expect(calls).toHaveBeenCalledTimes(2);
		expect(hosts(directory)).toEqual(['a']);

		await vi.advanceTimersByTimeAsync(LIST_REFRESH_INTERVAL_MS - 1);
		expect(calls).toHaveBeenCalledTimes(2);
		await vi.advanceTimersByTimeAsync(1);
		expect(calls).toHaveBeenCalledTimes(3);

		directory.stop();
	});

	it('does nothing when started twice', async () => {
		const { source, calls } = countedProvider(() => Promise.resolve([candidate('a')]));
		const { directory } = createDirectory([source], () => healthy());

		await directory.start();
		await directory.start();

		expect(calls).toHaveBeenCalledTimes(1);
		directory.stop();
	});

	it('tells the health of each listed node, and nothing about unlisted ones', async () => {
		const { directory } = createDirectory(
			[provider(() => Promise.resolve([candidate('up'), candidate('down')]))],
			(node) => (node.host === 'up' ? healthy() : unhealthy)
		);
		await directory.refreshList();
		await directory.probeDue();

		expect(directory.healthOf(candidate('up').id)?.kind).toBe('healthy');
		expect(directory.healthOf(candidate('down').id)).toEqual({
			kind: 'unhealthy',
			failures: 1,
			reason: 'down'
		});
		expect(directory.healthOf(candidate('gone').id)).toBeUndefined();
	});
});
