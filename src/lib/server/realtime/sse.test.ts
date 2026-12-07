import { afterEach, describe, expect, it, vi } from 'vitest';
import { HEARTBEAT_INTERVAL_MS, sseMessage, sseResponse } from './sse.ts';

afterEach(() => {
	vi.useRealTimers();
});

async function readChunk(reader: ReadableStreamDefaultReader<Uint8Array>): Promise<string> {
	const { value } = await reader.read();
	return new TextDecoder().decode(value);
}

describe('sseMessage', () => {
	it('formats the data as a JSON data line followed by a blank line', () => {
		expect(sseMessage({ type: 'state' })).toBe('data: {"type":"state"}\n\n');
	});
});

describe('sseResponse', () => {
	it('streams sent data with event-stream headers', async () => {
		const response = sseResponse(new AbortController().signal, (send) => {
			send({ hello: 'world' });
			return () => undefined;
		});

		expect(response.headers.get('Content-Type')).toBe('text/event-stream');
		const reader = response.body?.getReader();
		expect(reader).toBeDefined();
		if (reader === undefined) return;
		expect(await readChunk(reader)).toBe('data: {"hello":"world"}\n\n');
	});

	it('sends heartbeats while idle', async () => {
		vi.useFakeTimers();
		const response = sseResponse(new AbortController().signal, () => () => undefined);
		const reader = response.body?.getReader();
		if (reader === undefined) throw new Error('missing body');

		vi.advanceTimersByTime(HEARTBEAT_INTERVAL_MS);

		expect(await readChunk(reader)).toBe(': ping\n\n');
	});

	it('runs the cleanup and closes the stream when the client disconnects', async () => {
		const controller = new AbortController();
		const cleanup = vi.fn();
		const response = sseResponse(controller.signal, () => cleanup);
		const reader = response.body?.getReader();
		if (reader === undefined) throw new Error('missing body');

		controller.abort();

		expect(cleanup).toHaveBeenCalledOnce();
		expect((await reader.read()).done).toBe(true);
	});
});
