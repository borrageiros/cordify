import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLogger, type LogEntry } from '../logger.ts';
import { deleteLater } from './transient-message.ts';

describe('deleteLater', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('deletes the message once its lifetime is over, not before', async () => {
		const remove = vi.fn(() => Promise.resolve());
		deleteLater(
			remove,
			1_000,
			createLogger('error', () => undefined),
			{}
		);

		await vi.advanceTimersByTimeAsync(999);
		expect(remove).not.toHaveBeenCalled();
		await vi.advanceTimersByTimeAsync(1);
		expect(remove).toHaveBeenCalledOnce();
	});

	it('logs a deletion that fails', async () => {
		const entries: LogEntry[] = [];
		const log = createLogger('warn', (entry) => entries.push(entry));
		deleteLater(() => Promise.reject(new Error('unknown message')), 1_000, log, { guildId: 'g' });

		await vi.advanceTimersByTimeAsync(1_000);
		expect(entries).toMatchObject([
			{ level: 'warn', message: 'could not delete a transient message' }
		]);
	});
});
