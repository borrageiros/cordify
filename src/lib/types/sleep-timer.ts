/**
 * The sleep timer: when it goes off, the bot leaves the voice channel, as `/leave` does. Shared
 * by the player, the bot and the web.
 */
import { z } from 'zod';

const MS_PER_MINUTE = 60_000;

/** The timer lengths offered. */
export const SLEEP_DURATION_CHOICES = ['min15', 'min30', 'min45', 'min60', 'min90'] as const;
export type SleepDurationChoice = (typeof SLEEP_DURATION_CHOICES)[number];

/** Minutes of each length. */
export const SLEEP_MINUTES: Readonly<Record<SleepDurationChoice, number>> = {
	min15: 15,
	min30: 30,
	min45: 45,
	min60: 60,
	min90: 90
};

/** What the user can pick: a length, the end of the current song, or turning it off. */
export const SLEEP_CHOICES = [...SLEEP_DURATION_CHOICES, 'endOfTrack', 'off'] as const;
export const sleepChoiceSchema = z.enum(SLEEP_CHOICES);
export type SleepChoice = z.infer<typeof sleepChoiceSchema>;

/** How long a duration choice lasts, in milliseconds. */
export function sleepDurationMs(choice: SleepDurationChoice): number {
	return SLEEP_MINUTES[choice] * MS_PER_MINUTE;
}

/** Whether `choice` is one of the lengths, rather than the end of the song or off. */
export function isSleepDuration(choice: SleepChoice): choice is SleepDurationChoice {
	return choice !== 'endOfTrack' && choice !== 'off';
}

/**
 * A running timer, as snapshots carry it. The time left is relative, so the browser counts it
 * down from when it received it instead of trusting the server clock.
 */
export const sleepTimerSchema = z.discriminatedUnion('kind', [
	z.object({ kind: z.literal('timer'), remainingMs: z.number().int().nonnegative() }),
	z.object({ kind: z.literal('endOfTrack') })
]);
export type SleepTimerState = z.infer<typeof sleepTimerSchema>;
