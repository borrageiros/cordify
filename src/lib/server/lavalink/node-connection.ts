/** The connection of a `lavalink-client` node: whether it can be used, and how to abort it. */
import type { LavalinkNode } from 'lavalink-client';

/** Private members of `LavalinkNode` needed to abort a connection. */
interface NodeInternals {
	socket: {
		removeAllListeners(): void;
		on(event: 'error', listener: () => void): void;
		terminate(): void;
	} | null;
	resetReconnectionAttempts(): void;
}

/**
 * Whether the node can take requests: its socket is open, it has sent its session, and its info
 * is known. The library calls a node connected with the socket alone.
 */
export function isNodeReady(node: LavalinkNode): boolean {
	return node.connected && Boolean(node.sessionId) && node.info !== null;
}

/**
 * Cuts the node's connection at once, whatever its state, and cancels its pending reconnection.
 * The library cannot do it safely: closing a socket during its handshake emits an `error` after
 * the library has removed every listener, which would crash the process.
 */
export function abortConnection(node: LavalinkNode): void {
	// These members exist at runtime but are private in the library's types, and it has no public
	// way to abort a handshake. The cast is limited to this function.
	const internals = node as unknown as NodeInternals;
	internals.resetReconnectionAttempts();
	const { socket } = internals;
	if (socket === null) return;
	internals.socket = null;
	socket.removeAllListeners();
	// The connection is being thrown away, so how it ends does not matter.
	socket.on('error', () => undefined);
	socket.terminate();
}
