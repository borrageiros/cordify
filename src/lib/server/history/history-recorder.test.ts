import { describe, expect, it } from 'vitest';
import { testDatabase } from '../db/test-helpers.ts';
import { createLogger } from '../logger.ts';
import { PlayerRegistry } from '../player/player-registry.ts';
import { fakeBackend, requester, track } from '../player/test-helpers.ts';
import { HistoryRecorder } from './history-recorder.ts';
import { HistoryRepository } from './history-repository.ts';

const silentLogger = createLogger('error', () => undefined);

function setup(history?: HistoryRepository) {
	const { db, tracks } = testDatabase();
	const repository = history ?? new HistoryRepository(db, tracks, silentLogger);
	const registry = new PlayerRegistry(silentLogger);
	let now = 0;
	new HistoryRecorder(registry, repository, silentLogger, () => ++now);
	const backend = fakeBackend(['broken']);
	const player = registry.create({ guildId: 'g', voiceChannelId: 'voice', backend });
	return { repository, player, backend };
}

const recentTitles = (history: HistoryRepository): string[] =>
	history.recent('g', 10).map((played) => played.track.title);

describe('HistoryRecorder', () => {
	it('records each track that starts playing, with its requester', async () => {
		const { repository, player, backend } = setup();

		await player.enqueue([track('a'), track('b')], requester);
		await player.handleTrackEnd(backend.lastPlayId(), 'finished');

		expect(recentTitles(repository)).toEqual(['b', 'a']);
	});

	it('does not record tracks that failed to start', async () => {
		const { repository, player } = setup();

		await player.enqueue([track('broken'), track('a')], requester);

		expect(recentTitles(repository)).toEqual(['a']);
	});

	it('counts a looping track once', async () => {
		const { repository, player, backend } = setup();
		await player.enqueue([track('a')], requester);
		await player.setLoop('track');

		await player.handleTrackEnd(backend.lastPlayId(), 'finished');
		await player.handleTrackEnd(backend.lastPlayId(), 'finished');

		expect(repository.recent('g', 10)[0]?.playCount).toBe(1);
	});

	it('keeps playing when the history cannot be written', async () => {
		const { db, tracks } = testDatabase();
		db.close();
		const { player } = setup(new HistoryRepository(db, tracks, silentLogger));

		await player.enqueue([track('a')], requester);

		expect(player.snapshot().status).toBe('playing');
	});
});
