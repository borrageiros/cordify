import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BLAME_WINDOW_MS, NodeReputation, SUSPENSION_MS } from './node-reputation.ts';

beforeEach(() => {
	vi.useFakeTimers();
});
afterEach(() => {
	vi.useRealTimers();
});

describe('NodeReputation', () => {
	it('suspends a node only for a while', () => {
		const reputation = new NodeReputation();
		reputation.suspend('a');
		expect(reputation.isSuspended('a')).toBe(true);
		expect(reputation.isSuspended('b')).toBe(false);

		vi.advanceTimersByTime(SUSPENSION_MS);
		expect(reputation.isSuspended('a')).toBe(false);
	});

	it('considers a node broken after failing different tracks, not the same one twice', () => {
		const reputation = new NodeReputation();
		expect(reputation.blame('a', 'track 1')).toBe(false);
		expect(reputation.blame('a', 'track 1')).toBe(false);
		expect(reputation.blame('a', 'track 2')).toBe(true);
	});

	it('forgets failures that are too old', () => {
		const reputation = new NodeReputation();
		reputation.blame('a', 'track 1');
		vi.advanceTimersByTime(BLAME_WINDOW_MS);
		expect(reputation.blame('a', 'track 2')).toBe(false);
	});
});
