import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PositionClock } from './position-clock.ts';

describe('PositionClock', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('advances only while running', () => {
		const clock = new PositionClock();
		vi.advanceTimersByTime(1_000);
		expect(clock.read()).toBe(0);

		clock.start();
		vi.advanceTimersByTime(1_000);
		expect(clock.read()).toBe(1_000);

		clock.pause();
		vi.advanceTimersByTime(1_000);
		expect(clock.read()).toBe(1_000);
	});

	it('continues from a position set while running', () => {
		const clock = new PositionClock();
		clock.start();
		clock.set(5_000);
		vi.advanceTimersByTime(500);
		expect(clock.read()).toBe(5_500);
	});

	it('never reads past the limit', () => {
		const clock = new PositionClock();
		clock.start();
		vi.advanceTimersByTime(10_000);
		expect(clock.read(3_000)).toBe(3_000);
	});

	it('resets to 0 and stops', () => {
		const clock = new PositionClock();
		clock.start();
		vi.advanceTimersByTime(1_000);
		clock.reset();
		vi.advanceTimersByTime(1_000);
		expect(clock.read()).toBe(0);
	});

	it('advances at the rate, keeping the position reached before a change', () => {
		const clock = new PositionClock();
		clock.start();
		vi.advanceTimersByTime(1_000);
		clock.setRate(1.5);
		vi.advanceTimersByTime(1_000);
		expect(clock.read()).toBe(2_500);
	});

	it('keeps the rate across a reset', () => {
		const clock = new PositionClock();
		clock.setRate(2);
		clock.reset();
		clock.start();
		vi.advanceTimersByTime(1_000);
		expect(clock.read()).toBe(2_000);
	});
});
