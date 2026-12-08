/**
 * The period of a stats page, and the buckets of its activity chart. The history groups plays
 * by UTC day and leaves out days without plays; these fill the gaps, and group by month for the
 * year, so the chart shows every bucket of the period and stays readable.
 */
import { DAY_MS, type DailyPlays } from '../history/play-stats.ts';
import {
	STATS_PERIODS,
	type ActivityBucket,
	type StatsActivity,
	type StatsPeriod
} from '#lib/types/stats.ts';

/** When `period` started, if it ends at `now`. */
export function periodSince(period: StatsPeriod, now: number): number {
	return now - STATS_PERIODS[period] * DAY_MS;
}

/** The chart of `period`: by day, or by month for the year. */
export function activityOf(
	days: readonly DailyPlays[],
	period: StatsPeriod,
	now: number
): StatsActivity {
	const since = periodSince(period, now);
	return period === 'year'
		? { buckets: monthlyBuckets(days, since, now), unit: 'month' }
		: { buckets: dailyBuckets(days, since, now), unit: 'day' };
}

/** One bucket per UTC day from `since` to `now`, both included. */
export function dailyBuckets(
	days: readonly DailyPlays[],
	since: number,
	now: number
): ActivityBucket[] {
	const plays = new Map(days.map(({ day, plays: count }) => [day, count]));
	const buckets: ActivityBucket[] = [];
	for (let day = Math.floor(since / DAY_MS); day <= Math.floor(now / DAY_MS); day++) {
		buckets.push({ startsAt: day * DAY_MS, plays: plays.get(day) ?? 0 });
	}
	return buckets;
}

/** One bucket per UTC month from `since` to `now`, both included. */
export function monthlyBuckets(
	days: readonly DailyPlays[],
	since: number,
	now: number
): ActivityBucket[] {
	const plays = new Map<number, number>();
	for (const { day, plays: count } of days) {
		const month = monthStart(day * DAY_MS);
		plays.set(month, (plays.get(month) ?? 0) + count);
	}
	const buckets: ActivityBucket[] = [];
	const cursor = new Date(monthStart(since));
	while (cursor.getTime() <= now) {
		const startsAt = cursor.getTime();
		buckets.push({ startsAt, plays: plays.get(startsAt) ?? 0 });
		cursor.setUTCMonth(cursor.getUTCMonth() + 1);
	}
	return buckets;
}

function monthStart(time: number): number {
	const date = new Date(time);
	return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
}
