import { describe, expect, it, vi } from 'vitest';
import { createLogger } from '../logger.ts';
import type { AudioProvider, BackendEvents, SearchResult } from './audio-provider.ts';
import { PlayerRegistry } from './player-registry.ts';
import { PlayerService } from './player-service.ts';
import { fakeBackend, fakeProvider, requester, track, type FakeBackend } from './test-helpers.ts';

const silentLogger = createLogger('error', () => undefined);

function createService(result: SearchResult = { tracks: [track('a')], playlistName: null }): {
	service: PlayerService;
	registry: PlayerRegistry;
	backend: FakeBackend;
	connect: ReturnType<typeof vi.fn<AudioProvider['connect']>>;
	events: () => BackendEvents | undefined;
} {
	const backend = fakeBackend();
	let captured: BackendEvents | undefined;
	const connect = vi.fn<AudioProvider['connect']>((_guildId, _channelId, events) => {
		captured = events;
		return Promise.resolve(backend);
	});
	const provider = fakeProvider({ connect, search: () => Promise.resolve(result) });
	const registry = new PlayerRegistry(silentLogger);
	const service = new PlayerService(registry, provider, silentLogger);
	return { service, registry, backend, connect, events: () => captured };
}

const request = { guildId: 'g', voiceChannelId: 'voice-1', query: 'song', requester };

describe('PlayerService', () => {
	it('joins the channel on the first play and starts playing', async () => {
		const { service, connect } = createService();

		const result = await service.play(request);

		expect(connect).toHaveBeenCalledWith('g', 'voice-1', expect.anything());
		expect(result).toMatchObject({ startedPlaying: true, playlistName: null });
		expect(service.find('g')?.voiceChannelId).toBe('voice-1');
	});

	it('reuses the player afterwards and reports the queue position', async () => {
		const { service, connect } = createService();
		await service.play(request);

		const result = await service.play(request);

		expect(connect).toHaveBeenCalledOnce();
		expect(result).toMatchObject({ startedPlaying: false, position: 1 });
	});

	it('joins only once when two plays arrive at the same time', async () => {
		const { service, connect } = createService();
		await Promise.all([service.play(request), service.play(request)]);
		expect(connect).toHaveBeenCalledOnce();
	});

	it('queues every track of a playlist but only the first search result', async () => {
		const playlist = createService({ tracks: [track('a'), track('b')], playlistName: 'Mix' });
		expect((await playlist.service.play(request)).entries).toHaveLength(2);

		const search = createService({ tracks: [track('a'), track('b')], playlistName: null });
		expect((await search.service.play(request)).entries).toHaveLength(1);
	});

	it('fails with NO_RESULTS when nothing is found', async () => {
		const { service } = createService({ tracks: [], playlistName: null });
		await expect(service.play(request)).rejects.toMatchObject({
			code: 'NO_RESULTS',
			params: { query: 'song' }
		});
	});

	it('forwards backend track ends to the player', async () => {
		const { service, backend, events } = createService();
		await service.play(request);
		await service.play({ ...request, query: 'next' });

		events()?.onTrackEnd(backend.lastPlayId(), 'finished');
		await vi.waitFor(() => {
			expect(backend.play).toHaveBeenCalledTimes(2);
		});
	});

	it('leaves when the backend is lost', async () => {
		const { service, backend, events } = createService();
		await service.play(request);

		events()?.onLost('voice gone');

		await vi.waitFor(() => {
			expect(service.find('g')).toBeUndefined();
		});
		expect(backend.destroy).toHaveBeenCalledOnce();
	});

	it('require fails with NOTHING_PLAYING without a player', () => {
		const { service } = createService();
		expect(() => service.require('g')).toThrow(
			expect.objectContaining({ code: 'NOTHING_PLAYING' })
		);
	});
});
