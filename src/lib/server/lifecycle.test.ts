import { describe, expect, it, vi } from 'vitest';
import { Lifecycle } from './lifecycle.ts';
import { createLogger, type LogEntry } from './logger.ts';

function createTestLifecycle(taskTimeoutMs = 1_000): { lifecycle: Lifecycle; entries: LogEntry[] } {
	const entries: LogEntry[] = [];
	const lifecycle = new Lifecycle(
		createLogger('debug', (entry) => entries.push(entry)),
		taskTimeoutMs
	);
	return { lifecycle, entries };
}

describe('Lifecycle', () => {
	it('runs tasks in reverse registration order', async () => {
		const { lifecycle } = createTestLifecycle();
		const order: string[] = [];
		lifecycle.onShutdown('first', () => {
			order.push('first');
		});
		lifecycle.onShutdown('second', () => {
			order.push('second');
		});

		await lifecycle.shutdown('test');

		expect(order).toEqual(['second', 'first']);
	});

	it('runs tasks only once when shutdown is called again', async () => {
		const { lifecycle } = createTestLifecycle();
		const task = vi.fn();
		lifecycle.onShutdown('task', task);

		await Promise.all([lifecycle.shutdown('a'), lifecycle.shutdown('b')]);

		expect(task).toHaveBeenCalledOnce();
	});

	it('keeps running the remaining tasks when one fails, and logs the failure', async () => {
		const { lifecycle, entries } = createTestLifecycle();
		const after = vi.fn();
		lifecycle.onShutdown('after', after);
		lifecycle.onShutdown('failing', () => {
			throw new Error('boom');
		});

		await lifecycle.shutdown('test');

		expect(after).toHaveBeenCalledOnce();
		const failure = entries.find((entry) => entry.level === 'error');
		expect(failure?.context).toMatchObject({ task: 'failing' });
	});

	it('abandons a task that exceeds the timeout', async () => {
		vi.useFakeTimers();
		const { lifecycle } = createTestLifecycle(100);
		const after = vi.fn();
		lifecycle.onShutdown('after', after);
		lifecycle.onShutdown('hanging', () => new Promise<void>(() => undefined));

		const done = lifecycle.shutdown('test');
		await vi.advanceTimersByTimeAsync(100);
		await done;

		expect(after).toHaveBeenCalledOnce();
		vi.useRealTimers();
	});
});
