/**
 * A player's sleep timer: after a time, or when the current track ends, it calls `onExpire`,
 * which makes the bot leave. Lasts as long as the player; nothing is saved.
 */
import {
	isSleepDuration,
	sleepDurationMs,
	type SleepChoice,
	type SleepTimerState
} from '#lib/types/sleep-timer.ts';

type Pending =
	{ readonly kind: 'timer'; readonly endsAt: number } | { readonly kind: 'endOfTrack' };

export class SleepTimer {
	#pending: Pending | null = null;
	#timeout: ReturnType<typeof setTimeout> | undefined;

	constructor(private readonly onExpire: () => void) {}

	/** Starts, replaces or turns off the timer. A new choice always replaces the previous one. */
	set(choice: SleepChoice): void {
		this.clear();
		if (choice === 'off') return;
		if (!isSleepDuration(choice)) {
			this.#pending = { kind: 'endOfTrack' };
			return;
		}
		const durationMs = sleepDurationMs(choice);
		this.#pending = { kind: 'timer', endsAt: Date.now() + durationMs };
		this.#timeout = setTimeout(() => {
			this.#expire();
		}, durationMs);
	}

	/**
	 * Called when a track ends on its own. Returns whether the timer went off, in which case the
	 * player should not move on to the next track.
	 */
	trackEnded(): boolean {
		if (this.#pending?.kind !== 'endOfTrack') return false;
		this.#expire();
		return true;
	}

	/** The timer as snapshots show it, or `null` when it is off. */
	state(): SleepTimerState | null {
		const pending = this.#pending;
		if (pending === null) return null;
		if (pending.kind === 'endOfTrack') return pending;
		return { kind: 'timer', remainingMs: Math.max(0, pending.endsAt - Date.now()) };
	}

	/** Turns the timer off without calling `onExpire`. */
	clear(): void {
		clearTimeout(this.#timeout);
		this.#timeout = undefined;
		this.#pending = null;
	}

	#expire(): void {
		this.clear();
		this.onExpire();
	}
}
