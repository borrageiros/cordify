import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SleepTimer } from './sleep-timer.ts';

const MINUTE = 60_000;

describe('SleepTimer', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('goes off once its time has passed, and counts down meanwhile', () => {
		const onExpire = vi.fn();
		const timer = new SleepTimer(onExpire);
		timer.set('min15');

		vi.advanceTimersByTime(10 * MINUTE);
		expect(timer.state()).toEqual({ kind: 'timer', remainingMs: 5 * MINUTE });
		expect(onExpire).not.toHaveBeenCalled();

		vi.advanceTimersByTime(5 * MINUTE);
		expect(onExpire).toHaveBeenCalledOnce();
		expect(timer.state()).toBeNull();
	});

	it('replaces a running timer with the new choice', () => {
		const onExpire = vi.fn();
		const timer = new SleepTimer(onExpire);
		timer.set('min15');
		timer.set('min30');

		vi.advanceTimersByTime(15 * MINUTE);
		expect(onExpire).not.toHaveBeenCalled();
		vi.advanceTimersByTime(15 * MINUTE);
		expect(onExpire).toHaveBeenCalledOnce();
	});

	it('never goes off once turned off or cleared', () => {
		const onExpire = vi.fn();
		const timer = new SleepTimer(onExpire);
		timer.set('min15');
		timer.set('off');
		timer.set('endOfTrack');
		timer.clear();

		vi.advanceTimersByTime(60 * MINUTE);
		expect(timer.trackEnded()).toBe(false);
		expect(onExpire).not.toHaveBeenCalled();
	});

	it('waits for the end of the track when asked to', () => {
		const onExpire = vi.fn();
		const timer = new SleepTimer(onExpire);
		timer.set('endOfTrack');
		expect(timer.state()).toEqual({ kind: 'endOfTrack' });

		expect(timer.trackEnded()).toBe(true);
		expect(onExpire).toHaveBeenCalledOnce();
		expect(timer.state()).toBeNull();
	});

	it('lets tracks end normally while timing minutes', () => {
		const timer = new SleepTimer(vi.fn());
		timer.set('min30');
		expect(timer.trackEnded()).toBe(false);
	});
});
