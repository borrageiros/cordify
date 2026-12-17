import { describe, expect, it } from 'vitest';
import type { NodeHealth } from './node.ts';
import { planRenewal, RENEW_AFTER_FAILURES, SWAP_SCORE_RATIO } from './node-renewal.ts';
import { healthyNode } from './test-helpers.ts';

const failing = (failures: number): NodeHealth => ({ kind: 'unhealthy', failures, reason: 'down' });
const healthy = (latencyMs: number): NodeHealth => ({
	kind: 'healthy',
	...healthyNode('x', { latencyMs })
});

function plan(
	health: Record<string, NodeHealth | undefined>,
	options: { busy?: string[]; candidateLatencies?: number[] } = {}
) {
	const { busy = [], candidateLatencies = [100] } = options;
	return planRenewal({
		pool: Object.keys(health).map((id) => ({ id, isIdle: !busy.includes(id) })),
		healthOf: (id) => health[id],
		candidates: candidateLatencies.map((latencyMs, index) =>
			healthyNode(`free${String(index)}`, { latencyMs })
		)
	});
}

describe('planRenewal', () => {
	it('renews idle nodes that failed several checks in a row, or are no longer listed', () => {
		expect(
			plan(
				{ a: failing(RENEW_AFTER_FAILURES), b: undefined, c: healthy(100) },
				{ candidateLatencies: [100, 100] }
			)
		).toEqual([
			{ nodeId: 'a', reason: 'FailingChecks' },
			{ nodeId: 'b', reason: 'Unlisted' }
		]);
	});

	it('does not react to a single failed check', () => {
		expect(plan({ a: failing(RENEW_AFTER_FAILURES - 1) })).toEqual([]);
	});

	it('never renews a node someone is listening on', () => {
		expect(plan({ a: failing(10), b: healthy(10_000) }, { busy: ['a', 'b'] })).toEqual([]);
	});

	it('renews only as many nodes as there are candidates to replace them', () => {
		expect(plan({ a: undefined, b: undefined }, { candidateLatencies: [100] })).toHaveLength(1);
		expect(plan({ a: undefined }, { candidateLatencies: [] })).toEqual([]);
	});

	it('swaps the worst idle node only for a much better one', () => {
		const pool = { a: healthy(100), b: healthy(400), c: healthy(300) };
		expect(plan(pool, { candidateLatencies: [400 / SWAP_SCORE_RATIO] })).toEqual([
			{ nodeId: 'b', reason: 'BetterNodeAvailable' }
		]);
		expect(plan(pool, { candidateLatencies: [400 / SWAP_SCORE_RATIO + 1] })).toEqual([]);
	});

	it('leaves the swap for later while broken nodes are being renewed', () => {
		expect(
			plan({ a: failing(RENEW_AFTER_FAILURES), b: healthy(10_000) }, { candidateLatencies: [10] })
		).toEqual([{ nodeId: 'a', reason: 'FailingChecks' }]);
	});
});
