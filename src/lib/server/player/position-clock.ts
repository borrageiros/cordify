/**
 * Playback position without polling: a known position at a known time,
 * which advances with the wall clock while running.
 */
export class PositionClock {
	#ms = 0;
	#at = Date.now();
	#running = false;

	/** Current position, never above `limitMs` when given. */
	read(limitMs?: number): number {
		const position = this.#ms + (this.#running ? Date.now() - this.#at : 0);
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

	/** Back to 0, stopped. */
	reset(): void {
		this.#running = false;
		this.set(0);
	}
}
