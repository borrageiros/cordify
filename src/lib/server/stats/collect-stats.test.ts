import { describe, expect, it } from 'vitest';
import { testDatabase } from '../db/test-helpers.ts';
import { HistoryRepository } from '../history/history-repository.ts';
import { DAY_MS, PlayStats } from '../history/play-stats.ts';
import { createLogger } from '../logger.ts';
import { entry } from '../player/test-helpers.ts';
import { collectGuildStats } from './guild-stats.ts';
import { collectUserStats } from './user-stats.ts';
import type { QueueEntry } from '#lib/types/player.ts';

const NOW = DAY_MS * 100;
const MINUTE = 60_000;

const by = (title: string, requesterId: string): QueueEntry => ({
	...entry(title, { author: `artist-${title}`, durationMs: 2 * MINUTE }),
	requester: { id: requesterId, displayName: `name-${requesterId}` }
});

function seeded(): PlayStats {
	const { db, tracks } = testDatabase();
	const log = createLogger('error', () => undefined);
	const history = new HistoryRepository(db, tracks, log);
	history.record('g1', by('a', 'u1'), NOW - DAY_MS);
	history.record('g1', by('a', 'u2'), NOW - DAY_MS);
	history.record('g1', by('b', 'u1'), NOW - DAY_MS);
	history.record('g2', by('c', 'u1'), NOW - DAY_MS);
	history.record('gone', by('c', 'u1'), NOW - DAY_MS);
	history.record('g1', by('old', 'u1'), NOW - DAY_MS * 60);
	return new PlayStats(db, log);
}

describe('collectGuildStats', () => {
	it("sums the server's plays in the period and ranks its people, tracks and artists", () => {
		const stats = collectGuildStats(seeded(), 'g1', 'week', NOW);
		expect(stats).toMatchObject({ period: 'week', plays: 3, listeners: 2, listenedMs: 6 * MINUTE });
		expect(stats.topTracks.map(({ title, plays }) => [title, plays])).toEqual([
			['a', 2],
			['b', 1]
		]);
		expect(stats.topArtists[0]).toEqual({ name: 'artist-a', plays: 2 });
		expect(stats.activity.buckets.reduce((sum, { plays }) => sum + plays, 0)).toBe(3);
	});

	it('shows people by name only', () => {
		const stats = collectGuildStats(seeded(), 'g1', 'week', NOW);
		expect(stats.topPeople).toEqual([
			{ name: 'name-u1', plays: 2 },
			{ name: 'name-u2', plays: 1 }
		]);
	});
});

describe('collectUserStats', () => {
	it("counts only the person's own plays, on every server", () => {
		const stats = collectUserStats(seeded(), 'u1', () => undefined, 'week', NOW);
		expect(stats).toMatchObject({ plays: 4, guildCount: 3, listenedMs: 8 * MINUTE });
		expect(stats.topTracks.map(({ title }) => title)).toEqual(['c', 'a', 'b']);
	});

	it('names the servers the bot is still in, and leaves the rest without a name', () => {
		const guildOf = (id: string) =>
			id === 'gone' ? undefined : { id, name: `name-${id}`, iconUrl: null };
		const stats = collectUserStats(seeded(), 'u1', guildOf, 'week', NOW);
		expect(stats.topGuilds).toEqual([
			{ id: 'g1', name: 'name-g1', iconUrl: null, plays: 2 },
			expect.objectContaining({ plays: 1 }),
			expect.objectContaining({ plays: 1 })
		]);
		expect(stats.topGuilds.find(({ id }) => id === 'gone')?.name).toBeNull();
	});
});
