import { describe, expect, it } from 'vitest';
import { TrackCatalog } from '../catalog/track-catalog.ts';
import { createLogger } from '../logger.ts';
import { runPlayerAction } from './player-actions.ts';
import { PlayerRegistry } from './player-registry.ts';
import { PlayerService } from './player-service.ts';
import { fakeProvider, requester, track } from './test-helpers.ts';
import type { PlayerAction } from '#lib/types/player-actions.ts';

const silentLogger = createLogger('error', () => undefined);
const request = { guildId: 'g', voiceChannelId: 'voice', requester };

function setup() {
	const provider = fakeProvider({
		search: () => Promise.reject(new Error('web actions never search'))
	});
	const players = new PlayerService(new PlayerRegistry(silentLogger), provider, silentLogger);
	const catalog = new TrackCatalog();
	const run = (action: PlayerAction) => runPlayerAction(players, catalog, action, request);
	const snapshot = () => players.find('g')?.snapshot();
	const titles = () => ({
		current: snapshot()?.current?.track.title,
		upcoming: snapshot()?.upcoming.map((entry) => entry.track.title)
	});
	return { players, catalog, run, snapshot, titles };
}

describe('runPlayerAction', () => {
	it('fails with NOTHING_PLAYING when the guild has no player', async () => {
		const { run } = setup();

		await expect(run({ type: 'skip' })).rejects.toMatchObject({ code: 'NOTHING_PLAYING' });
	});

	it('adds catalog tracks at the end, next, or to play now', async () => {
		const { catalog, run, titles } = setup();
		const id = (title: string) => catalog.issue(track(title)).id;
		await run({ type: 'enqueue', trackIds: [id('a'), id('b')], position: 'last' });

		await run({ type: 'enqueue', trackIds: [id('next')], position: 'next' });
		expect(titles()).toEqual({ current: 'a', upcoming: ['next', 'b'] });

		await run({ type: 'enqueue', trackIds: [id('now')], position: 'now' });
		expect(titles()).toEqual({ current: 'now', upcoming: ['next', 'b'] });
	});

	it('rejects track ids the server did not issue, adding nothing', async () => {
		const { run, snapshot } = setup();

		await expect(
			run({ type: 'enqueue', trackIds: ['made-up'], position: 'last' })
		).rejects.toMatchObject({ code: 'TRACK_EXPIRED' });
		expect(snapshot()).toBeUndefined();
	});

	it('routes each action to the player', async () => {
		const { catalog, run, snapshot } = setup();
		const ids = [catalog.issue(track('a')).id, catalog.issue(track('b')).id];
		await run({ type: 'enqueue', trackIds: ids, position: 'last' });

		const second = snapshot()?.upcoming[0]?.entryId ?? '';
		await run({ type: 'jump', entryId: second });
		expect(snapshot()?.current?.track.title).toBe('b');
		await run({ type: 'volume', volume: 40 });
		await run({ type: 'loop', mode: 'queue' });
		await run({ type: 'pause' });
		await run({ type: 'clear' });

		expect(snapshot()).toMatchObject({ volume: 40, loop: 'queue', status: 'paused', upcoming: [] });
	});

	it('leaves the voice channel, destroying the player and its queue', async () => {
		const { catalog, run, snapshot } = setup();
		await run({ type: 'enqueue', trackIds: [catalog.issue(track('a')).id], position: 'last' });

		await run({ type: 'leave' });

		expect(snapshot()).toBeUndefined();
		await expect(run({ type: 'leave' })).rejects.toMatchObject({ code: 'NOTHING_PLAYING' });
	});
});
