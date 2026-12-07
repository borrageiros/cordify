import { describe, expect, it } from 'vitest';
import { nextLoopMode } from './next-loop-mode.ts';

describe('nextLoopMode', () => {
	it('cycles off, queue, track and back to off', () => {
		expect(nextLoopMode('off')).toBe('queue');
		expect(nextLoopMode('queue')).toBe('track');
		expect(nextLoopMode('track')).toBe('off');
	});
});
