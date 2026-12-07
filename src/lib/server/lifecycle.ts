/**
 * Process lifecycle: runs registered cleanup tasks once when the app shuts down.
 * In production `adapter-node` emits `sveltekit:shutdown` after it stops accepting requests.
 * In dev there is no such event, so SIGINT/SIGTERM are handled directly.
 */
import { dev } from '$app/env';
import { logger, type Logger } from './logger.ts';
import { singleton } from './singleton.ts';
import { withTimeout } from '#lib/utils/with-timeout.ts';

export type ShutdownTask = () => Promise<void> | void;

interface NamedTask {
	readonly name: string;
	readonly run: ShutdownTask;
}

/** Maximum time a single shutdown task may take before it is abandoned. */
export const SHUTDOWN_TASK_TIMEOUT_MS = 5_000;

/** Holds shutdown tasks and runs them in reverse registration order, like a stack. */
export class Lifecycle {
	readonly #tasks: NamedTask[] = [];
	#shutdown: Promise<void> | undefined;

	constructor(
		private readonly log: Logger,
		private readonly taskTimeoutMs: number = SHUTDOWN_TASK_TIMEOUT_MS
	) {}

	/** Registers a cleanup task. Tasks registered later run first. */
	onShutdown(name: string, run: ShutdownTask): void {
		this.#tasks.push({ name, run });
	}

	/**
	 * Runs every task one by one. A task that fails or times out is logged and does not stop the rest.
	 * Calling it again returns the same promise, so tasks never run twice.
	 */
	shutdown(reason: string): Promise<void> {
		this.#shutdown ??= this.#runTasks(reason);
		return this.#shutdown;
	}

	async #runTasks(reason: string): Promise<void> {
		this.log.info('shutting down', { reason });
		for (const task of this.#tasks.toReversed()) {
			try {
				await withTimeout(Promise.resolve(task.run()), this.taskTimeoutMs);
			} catch (error) {
				this.log.error('shutdown task failed', { task: task.name, error });
			}
		}
		this.log.info('shutdown complete');
	}
}

/** The app-wide lifecycle. Its process listeners are attached once, on first use. */
export function getLifecycle(): Lifecycle {
	return singleton('lifecycle', () => {
		const lifecycle = new Lifecycle(logger);
		attachProcessListeners(lifecycle);
		return lifecycle;
	});
}

function attachProcessListeners(lifecycle: Lifecycle): void {
	process.once('sveltekit:shutdown', (reason: unknown) => {
		void lifecycle.shutdown(String(reason));
	});

	if (!dev) return;

	// Dev only: listening to these signals replaces Node's default exit, so exit explicitly.
	for (const signal of ['SIGINT', 'SIGTERM'] as const) {
		process.once(signal, () => {
			void lifecycle.shutdown(signal).finally(() => process.exit(0));
		});
	}
}
