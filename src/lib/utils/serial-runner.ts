export interface SerialRunner {
	/** Runs `task` after every task queued before it has settled, so tasks never overlap. */
	run<T>(task: () => Promise<T>): Promise<T>;
}

/** Creates a queue that runs async tasks one at a time, in call order. A failing task does not block the next ones. */
export function createSerialRunner(): SerialRunner {
	let tail: Promise<unknown> = Promise.resolve();
	return {
		run<T>(task: () => Promise<T>): Promise<T> {
			const result = tail.then(task);
			tail = result.catch(() => undefined);
			return result;
		}
	};
}
