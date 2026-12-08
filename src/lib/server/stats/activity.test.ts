import { describe, expect, it } from 'vitest';
import { DAY_MS } from '../history/play-stats.ts';
import { activityOf, dailyBuckets, monthlyBuckets, periodSince } from './activity.ts';

describe('dailyBuckets', () => {
	it('has every day of the period, with zero for days without plays', () => {
		const buckets = dailyBuckets([{ day: 11, plays: 4 }], DAY_MS * 10 + 5, DAY_MS * 12 + 5);
		expect(buckets).toEqual([
			{ startsAt: DAY_MS * 10, plays: 0 },
			{ startsAt: DAY_MS * 11, plays: 4 },
			{ startsAt: DAY_MS * 12, plays: 0 }
		]);
	});
});

describe('monthlyBuckets', () => {
	it('adds up the days of each UTC month, and keeps empty months', () => {
		const day = (iso: string) => Date.parse(iso) / DAY_MS;
		const buckets = monthlyBuckets(
			[
				{ day: day('2026-01-03'), plays: 2 },
				{ day: day('2026-01-20'), plays: 3 },
				{ day: day('2026-03-01'), plays: 1 }
			],
			Date.parse('2026-01-15T10:00:00Z'),
			Date.parse('2026-03-02T10:00:00Z')
		);
		expect(buckets).toEqual([
			{ startsAt: Date.parse('2026-01-01'), plays: 5 },
			{ startsAt: Date.parse('2026-02-01'), plays: 0 },
			{ startsAt: Date.parse('2026-03-01'), plays: 1 }
		]);
	});
});

describe('activityOf', () => {
	it('charts by day, and by month for the year', () => {
		const now = DAY_MS * 400;
		expect(activityOf([], 'week', now).unit).toBe('day');
		expect(activityOf([], 'week', now).buckets).toHaveLength(8);
		expect(activityOf([], 'year', now).unit).toBe('month');
		expect(periodSince('month', now)).toBe(now - DAY_MS * 30);
	});
});
