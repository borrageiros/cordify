/**
 * Playback position without polling: a known position at a known time,
 * which advances with the wall clock while running, at the playback rate.
 */
export class PositionClock {
	#ms = 0;
	#at = Date.now();
	#running = false;
	/** Track milliseconds per real millisecond: above 1 when the track is sped up. */
	#rate = 1;

	/** Current position, never above `limitMs` when given. */
	read(limitMs?: number): number {
		const position = this.#ms + (this.#running ? (Date.now() - this.#at) * this.#rate : 0);
		return limitMs === undefined ? position : Math.min(position, limitMs);
	}

	/** Sets the position, keeping the running state. */
	set(ms: number): void {
		this.#ms = ms;
		this.#at = Date.now();
	}

	start(): void {
		this.set(this.#ms);
		this.#running = true;
	}

	pause(): void {
		this.set(this.read());
		this.#running = false;
	}

	/** Changes the rate from now on, keeping the position reached so far. Survives `reset()`. */
	setRate(rate: number): void {
		this.set(this.read());
		this.#rate = rate;
	}

	/** Back to 0, stopped. */
	reset(): void {
		this.#running = false;
		this.set(0);
	}
}
