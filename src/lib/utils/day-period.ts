export const DAY_PERIODS = ['morning', 'afternoon', 'evening'] as const;

/** Part of the day a greeting refers to. */
export type DayPeriod = (typeof DAY_PERIODS)[number];

/** Local hours where the morning and the afternoon start; the evening runs until the morning. */
const MORNING_START_HOUR = 6;
const AFTERNOON_START_HOUR = 12;
const EVENING_START_HOUR = 20;

/** Part of the day of a local hour (0–23), as "good morning" or "buenas tardes" mean it. */
export function dayPeriodOf(hour: number): DayPeriod {
	if (hour >= MORNING_START_HOUR && hour < AFTERNOON_START_HOUR) return 'morning';
	if (hour >= AFTERNOON_START_HOUR && hour < EVENING_START_HOUR) return 'afternoon';
	return 'evening';
}
