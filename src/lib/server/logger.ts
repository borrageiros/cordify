import { LOG_LEVEL } from '$app/env/private';
import { LOG_LEVELS, type LogLevel } from './log-level.ts';

/** Structured data attached to a log entry. `Error` values are serialized with their stack and cause. */
export type LogContext = Readonly<Record<string, unknown>>;

export interface LogEntry {
	readonly timestamp: Date;
	readonly level: LogLevel;
	readonly message: string;
	readonly context: LogContext | undefined;
}

export type LogWriter = (entry: LogEntry) => void;

export interface Logger {
	debug(message: string, context?: LogContext): void;
	info(message: string, context?: LogContext): void;
	warn(message: string, context?: LogContext): void;
	error(message: string, context?: LogContext): void;
}

interface SerializedError {
	readonly name: string;
	readonly message: string;
	readonly stack: string | undefined;
	readonly cause: unknown;
}

function serializeError(error: Error): SerializedError {
	return {
		name: error.name,
		message: error.message,
		stack: error.stack,
		cause: error.cause instanceof Error ? serializeError(error.cause) : error.cause
	};
}

/** Turns a log entry into a single line: `<ISO time> <LEVEL> <message> <context as JSON>`. */
export function formatLogEntry(entry: LogEntry): string {
	const head = `${entry.timestamp.toISOString()} ${entry.level.toUpperCase()} ${entry.message}`;
	if (entry.context === undefined) return head;

	const context = JSON.stringify(entry.context, (_key, value: unknown) =>
		value instanceof Error ? serializeError(value) : value
	);
	return `${head} ${context}`;
}

const writeToConsole: LogWriter = (entry) => {
	const line = formatLogEntry(entry);
	// The logger is the only place allowed to write to the console.
	// eslint-disable-next-line no-console
	if (entry.level === 'error' || entry.level === 'warn') console.error(line);
	// eslint-disable-next-line no-console
	else console.log(line);
};

/**
 * Creates a logger that drops entries below `level`.
 * Use the shared `logger` in app code; this factory exists for tests and custom writers.
 */
export function createLogger(level: LogLevel, write: LogWriter = writeToConsole): Logger {
	const minimum = LOG_LEVELS.indexOf(level);
	const log =
		(entryLevel: LogLevel) =>
		(message: string, context?: LogContext): void => {
			if (LOG_LEVELS.indexOf(entryLevel) < minimum) return;
			write({ timestamp: new Date(), level: entryLevel, message, context });
		};

	return { debug: log('debug'), info: log('info'), warn: log('warn'), error: log('error') };
}

/** The app-wide logger, configured with `LOG_LEVEL`. */
export const logger: Logger = createLogger(LOG_LEVEL);
