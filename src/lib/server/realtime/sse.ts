/** Server-Sent Events responses. */

/** Comment lines keep idle connections open through proxies that close silent ones. */
export const HEARTBEAT_INTERVAL_MS = 25_000;

/** Formats one SSE message carrying `data` as JSON. */
export function sseMessage(data: unknown): string {
	return `data: ${JSON.stringify(data)}\n\n`;
}

/**
 * Creates an SSE response. `start` receives a `send` function and returns a cleanup function,
 * called when the client disconnects (`signal` aborts).
 */
export function sseResponse(
	signal: AbortSignal,
	start: (send: (data: unknown) => void) => () => void
): Response {
	const encoder = new TextEncoder();
	const stream = new ReadableStream<Uint8Array>({
		start(controller) {
			let closed = false;
			const write = (chunk: string): void => {
				if (!closed) controller.enqueue(encoder.encode(chunk));
			};
			const stop = start((data) => {
				write(sseMessage(data));
			});
			const heartbeat = setInterval(() => {
				write(': ping\n\n');
			}, HEARTBEAT_INTERVAL_MS);

			signal.addEventListener(
				'abort',
				() => {
					closed = true;
					clearInterval(heartbeat);
					stop();
					controller.close();
				},
				{ once: true }
			);
		}
	});

	return new Response(stream, {
		headers: {
			'Content-Type': 'text/event-stream',
			'Cache-Control': 'no-cache, no-transform',
			Connection: 'keep-alive',
			// Disables response buffering in nginx, which would delay events.
			'X-Accel-Buffering': 'no'
		}
	});
}
