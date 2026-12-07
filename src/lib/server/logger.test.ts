import { describe, expect, it } from 'vitest';
import { createLogger, formatLogEntry, type LogEntry } from './logger.ts';

function collect(): { entries: LogEntry[]; write: (entry: LogEntry) => void } {
	const entries: LogEntry[] = [];
	return { entries, write: (entry) => entries.push(entry) };
}

describe('createLogger', () => {
	it('drops entries below the configured level', () => {
		const { entries, write } = collect();
		const log = createLogger('warn', write);

		log.debug('debug');
		log.info('info');
		log.warn('warn');
		log.error('error');

		expect(entries.map((entry) => entry.level)).toEqual(['warn', 'error']);
	});

	it('passes the message and context to the writer', () => {
		const { entries, write } = collect();
		createLogger('debug', write).info('node switched', { nodeId: 'a' });

		expect(entries[0]).toMatchObject({ message: 'node switched', context: { nodeId: 'a' } });
	});
});

describe('formatLogEntry', () => {
	const timestamp = new Date('2026-01-01T00:00:00.000Z');

	it('writes time, level and message when there is no context', () => {
		const line = formatLogEntry({
			timestamp,
			level: 'info',
			message: 'started',
			context: undefined
		});
		expect(line).toBe('2026-01-01T00:00:00.000Z INFO started');
	});

	it('serializes errors in the context with their cause', () => {
		const error = new Error('outer', { cause: new Error('inner') });
		const line = formatLogEntry({
			timestamp,
			level: 'error',
			message: 'failed',
			context: { error }
		});

		expect(line).toContain('"message":"outer"');
		expect(line).toContain('"message":"inner"');
	});
});
