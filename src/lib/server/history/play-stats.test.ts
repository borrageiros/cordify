import { describe, expect, it } from 'vitest';
import { testDatabase } from '../db/test-helpers.ts';
import { createLogger } from '../logger.ts';
import { entry } from '../player/test-helpers.ts';
import { HistoryRepository } from './history-repository.ts';
import { DAY_MS, EVERYWHERE, PlayStats } from './play-stats.ts';
import { AUTOPLAY_REQUESTER, type QueueEntry, type Track } from '#lib/types/player.ts';

const silentLogger = createLogger('error', () => undefined);
const MINUTE = 60_000;

/** An entry asked for by `requesterId`, named after it. */
const by = (title: string, requesterId: string, overrides: Partial<Track> = {}): QueueEntry => ({
	...entry(title, overrides),
	requester: { id: requesterId, displayName: `name-${requesterId}` }
});

const titles = (played: readonly { track: { title: string } }[]): string[] =>
	played.map((item) => item.track.title);

function seeded(): { stats: PlayStats; history: HistoryRepository } {
	const { db, tracks } = testDatabase();
	const history = new HistoryRepository(db, tracks, silentLogger);
	history.record('g1', by('old', 'u1'), 1);
	history.record('g1', by('a', 'u1', { author: 'Artist A', durationMs: 3 * MINUTE }), 100);
	history.record('g1', by('a', 'u2', { author: 'Artist A', durationMs: 3 * MINUTE }), 101);
	history.record('g2', by('b', 'u1', { author: 'Artist B', durationMs: 2 * MINUTE }), 102);
	history.record('g2', { ...entry('auto'), requester: AUTOPLAY_REQUESTER }, 103);
	history.record('g2', by('radio', 'u1', { isStream: true, durationMs: 10 * MINUTE }), 104);
	return { stats: new PlayStats(db, silentLogger), history };
}

describe('PlayStats', () => {
	it('counts plays, people, guilds and listening time since a time, streams left out', () => {
		expect(seeded().stats.totals(EVERYWHERE, 100)).toEqual({
			plays: 5,
			users: 2,
			guilds: 2,
			// a twice, b once and autoplay's 3-minute default track; the stream does not count.
			listenedMs: 3 * MINUTE * 2 + 2 * MINUTE + 3 * MINUTE
		});
	});

	it('narrows every count to a guild or a person', () => {
		const { stats } = seeded();
		expect(stats.totals({ guildId: 'g1' }, 100)).toMatchObject({ plays: 2, users: 2, guilds: 1 });
		expect(stats.totals({ requesterId: 'u1' }, 0)).toMatchObject({ plays: 4, guilds: 2 });
		expect(titles(stats.topTracks({ requesterId: 'u2' }, 0, 10))).toEqual(['a']);
		expect(stats.playsPerGuild({ requesterId: 'u1' }, 100, 10)).toEqual([
			{ id: 'g2', plays: 2 },
			{ id: 'g1', plays: 1 }
		]);
	});

	it('ranks guilds and requesters by plays, without autoplay', () => {
		const { stats } = seeded();
		expect(stats.playsPerGuild(EVERYWHERE, 100, 10)).toEqual([
			{ id: 'g2', plays: 3 },
			{ id: 'g1', plays: 2 }
		]);
		expect(stats.topRequesters(EVERYWHERE, 100, 10)).toEqual([
			{ id: 'u1', name: 'name-u1', plays: 3 },
			{ id: 'u2', name: 'name-u2', plays: 1 }
		]);
		expect(stats.topRequesters({ guildId: 'g2' }, 100, 1)).toHaveLength(1);
	});

	it('ranks tracks and artists', () => {
		const { stats } = seeded();
		expect(titles(stats.topTracks(EVERYWHERE, 100, 1))).toEqual(['a']);
		expect(stats.topArtists({ guildId: 'g1' }, 100, 10)).toEqual([{ id: 'Artist A', plays: 2 }]);
	});

	it('ranks the most played tracks of a guild, the most recent first on a tie', () => {
		const { db, tracks } = testDatabase();
		const history = new HistoryRepository(db, tracks, silentLogger);
		for (const at of [1, 2, 3]) history.record('g', entry('old'), at);
		history.record('g', entry('a'), 10);
		history.record('g', entry('b'), 11);
		history.record('g', entry('b'), 12);
		const stats = new PlayStats(db, silentLogger);

		expect(titles(stats.topTracks({ guildId: 'g' }, 10, 10))).toEqual(['b', 'a']);
		expect(titles(stats.topTracks({ guildId: 'g' }, 0, 1))).toEqual(['old']);
	});

	it('groups plays by UTC day', () => {
		const { db, tracks } = testDatabase();
		const history = new HistoryRepository(db, tracks, silentLogger);
		history.record('g', entry('a'), DAY_MS * 3 + 5);
		history.record('g', entry('b'), DAY_MS * 3 + 6);
		history.record('h', entry('c'), DAY_MS * 5);

		const stats = new PlayStats(db, silentLogger);
		expect(stats.playsPerDay(EVERYWHERE, DAY_MS * 3)).toEqual([
			{ day: 3, plays: 2 },
			{ day: 5, plays: 1 }
		]);
		expect(stats.playsPerDay({ guildId: 'h' }, 0)).toEqual([{ day: 5, plays: 1 }]);
	});
});
