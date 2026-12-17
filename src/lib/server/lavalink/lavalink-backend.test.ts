import type { LavalinkNode, Player } from 'lavalink-client';
import { describe, expect, it, vi } from 'vitest';
import { LavalinkBackend } from './lavalink-backend.ts';
import { createLavalinkManager } from './lavalink-manager.ts';
import { candidate, makeReady, silentLogger } from './test-helpers.ts';
import type { Track } from '#lib/types/player.ts';

const VOICE = { token: 'token', endpoint: 'endpoint', sessionId: 'voice', channelId: '2' };
/** What a node answers to an update it accepts. */
const ACCEPTED = {
	guildId: '9',
	volume: 20,
	paused: false,
	voice: VOICE,
	filters: {},
	state: { time: 0, position: 0, connected: true, ping: 0 }
};
/** An error body; the library returns it as if the update had worked. */
const REFUSED = { ...ACCEPTED, status: 500, message: 'broken' };
const TRACK: Track = {
	encoded: 'encoded',
	identifier: 'id',
	title: 'Title',
	author: 'Author',
	durationMs: 200_000,
	isStream: false,
	uri: null,
	artworkUrl: null,
	sourceName: 'youtube'
};

function setup(options: { hasAlternative?: boolean } = {}) {
	const manager = createLavalinkManager({ clientId: '1', sendToShard: () => undefined });
	const createNode = (host: string): LavalinkNode => {
		const { id, port, password, secure } = candidate(host);
		const node = manager.nodeManager.createNode({
			id,
			host,
			port,
			authorization: password,
			secure
		});
		makeReady(node);
		vi.spyOn(node, 'destroyPlayer').mockResolvedValue(undefined);
		return node;
	};
	const bad = createNode('bad');
	const good = createNode('good');
	const badUpdate = vi.spyOn(bad, 'updatePlayer').mockResolvedValue(ACCEPTED);
	const goodUpdate = vi.spyOn(good, 'updatePlayer').mockResolvedValue(ACCEPTED);
	const player: Player = manager.createPlayer({
		guildId: '9',
		voiceChannelId: '2',
		node: bad.id
	});
	player.voice = VOICE;
	const pool = {
		alternativeTo: () => (options.hasAlternative === false ? undefined : good),
		blame: vi.fn(),
		evict: vi.fn()
	};
	const backend = new LavalinkBackend(player, () => true, pool, silentLogger);
	return { backend, player, pool, bad, good, badUpdate, goodUpdate };
}

describe('LavalinkBackend', () => {
	it('plays on another node, with voice, when the current one does not answer', async () => {
		const { backend, player, pool, bad, good, badUpdate, goodUpdate } = setup();
		badUpdate.mockRejectedValue(new Error('timeout'));

		await backend.play(TRACK, 1, 20);

		expect(player.node).toBe(good);
		expect(goodUpdate.mock.calls[0]?.[0].playerOptions).toMatchObject({
			track: { encoded: 'encoded', userData: { playId: 1 } },
			volume: 20,
			voice: VOICE
		});
		expect(pool.evict).toHaveBeenCalledWith(bad, 'PlayRequestFailed');
	});

	it('treats an error body as a failure, though the library does not', async () => {
		const { backend, player, good, badUpdate } = setup();
		badUpdate.mockResolvedValue(REFUSED);
		await backend.play(TRACK, 1, 20);
		expect(player.node).toBe(good);
	});

	it('fails without evicting anyone when no node accepts the track', async () => {
		const { backend, pool, badUpdate, goodUpdate } = setup();
		badUpdate.mockRejectedValue(new Error('first'));
		goodUpdate.mockRejectedValue(new Error('second'));
		await expect(backend.play(TRACK, 1, 20)).rejects.toThrow('first');
		expect(pool.evict).not.toHaveBeenCalled();
	});

	it('fails when there is no other node', async () => {
		const { backend, badUpdate } = setup({ hasAlternative: false });
		badUpdate.mockRejectedValue(new Error('timeout'));
		await expect(backend.play(TRACK, 1, 20)).rejects.toThrow('timeout');
	});

	it('retries a failed track from where it was, only once', async () => {
		const { backend, goodUpdate } = setup();
		await backend.play(TRACK, 1, 20);
		backend.onPosition(1, 60_000);

		expect(await backend.retryElsewhere(1, new Error('failed'))).toBe(true);
		expect(goodUpdate.mock.calls[0]?.[0].playerOptions).toMatchObject({ position: 60_000 });
		expect(await backend.retryElsewhere(1, new Error('failed'))).toBe(false);
	});

	it('ignores failures of an earlier playback', async () => {
		const { backend, goodUpdate } = setup();
		await backend.play(TRACK, 2, 20);
		expect(await backend.retryElsewhere(1, new Error('failed'))).toBe(false);
		expect(goodUpdate).not.toHaveBeenCalled();
	});

	it('blames the first node only once the second one is really playing', async () => {
		const { backend, pool, bad } = setup();
		await backend.play(TRACK, 1, 20);
		await backend.retryElsewhere(1, new Error('failed'));
		backend.onPosition(1, 0);
		expect(pool.blame).not.toHaveBeenCalled();

		backend.onPosition(1, 5_000);
		backend.onPosition(1, 10_000);
		expect(pool.blame).toHaveBeenCalledExactlyOnceWith(bad, 'id');
	});

	it('gives the new node the voice data even if playback stops during the change', async () => {
		const { backend, goodUpdate } = setup();
		await backend.play(TRACK, 1, 20);
		const retry = backend.retryElsewhere(1, new Error('failed'));
		await backend.stop();
		expect(await retry).toBe(false);
		goodUpdate.mockClear();

		await backend.play(TRACK, 2, 20);
		expect(goodUpdate.mock.calls[0]?.[0].playerOptions).toMatchObject({ voice: VOICE });
	});
});
