import { describe, expect, it } from 'vitest';
import { nodesSupporting, rankNodes } from './ranking.ts';
import { healthyNode } from './test-helpers.ts';

const ids = (nodes: readonly { candidate: { host: string } }[]): string[] =>
	nodes.map((node) => node.candidate.host);

describe('rankNodes', () => {
	it('puts faster nodes first', () => {
		const ranked = rankNodes([
			healthyNode('slow', { latencyMs: 300 }),
			healthyNode('fast', { latencyMs: 50 })
		]);
		expect(ids(ranked)).toEqual(['fast', 'slow']);
	});

	it('penalizes nodes under heavy CPU load', () => {
		const ranked = rankNodes([
			healthyNode('busy', { latencyMs: 100, cpuLoad: 1 }),
			healthyNode('idle', { latencyMs: 150, cpuLoad: 0 })
		]);
		expect(ids(ranked)).toEqual(['idle', 'busy']);
	});

	it('breaks ties by id', () => {
		const ranked = rankNodes([healthyNode('b'), healthyNode('a')]);
		expect(ids(ranked)).toEqual(['a', 'b']);
	});
});

describe('nodesSupporting', () => {
	it('keeps only nodes with the source manager, in ranked order', () => {
		const ranked = [
			healthyNode('a', { sourceManagers: ['youtube'] }),
			healthyNode('b', { sourceManagers: ['youtube', 'spotify'] }),
			healthyNode('c', { sourceManagers: ['spotify'] })
		];
		expect(ids(nodesSupporting(ranked, 'spotify'))).toEqual(['b', 'c']);
	});
});
