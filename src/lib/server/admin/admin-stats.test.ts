import { describe, expect, it } from 'vitest';
import { testDatabase } from '../db/test-helpers.ts';
import { HistoryRepository } from '../history/history-repository.ts';
import { DAY_MS, PlayStats } from '../history/play-stats.ts';
import { createLogger } from '../logger.ts';
import { entry, snapshot } from '../player/test-helpers.ts';
import { collectAdminStats, type AdminSources, type CachedGuild } from './admin-stats.ts';

const NOW = DAY_MS * 100;

const guild = (id: string, memberCount: number): CachedGuild => ({
	id,
	name: `name-${id}`,
	iconUrl: null,
	memberCount,
	joinedAt: 0
});

function sources(overrides: Partial<AdminSources> = {}): AdminSources {
	const { db, tracks } = testDatabase();
	const log = createLogger('error', () => undefined);
	const history = new HistoryRepository(db, tracks, log);
	history.record('g1', entry('a'), NOW - DAY_MS);
	history.record('g1', entry('a'), NOW - DAY_MS);
	history.record('gone', entry('b'), NOW - DAY_MS);
	history.record('g2', entry('old'), NOW - DAY_MS * 60);
	return {
		history: new PlayStats(db, log),
		guilds: [guild('g1', 10), guild('g2', 5)],
		players: [],
		voiceChannel: () => ({ name: 'General', listeners: 3 }),
		nodes: [],
		sessions: 0,
		favorites: 0,
		playlists: 0,
		uptimeMs: 0,
		memoryBytes: 0,
		...overrides
	};
}

describe('collectAdminStats', () => {
	it('counts only the plays of the period', () => {
		const stats = collectAdminStats(sources(), 'week', NOW);
		expect(stats.overview).toMatchObject({ plays: 3, activeGuilds: 2, guilds: 2, members: 15 });
		expect(stats.activity.buckets).toHaveLength(8);
		expect(stats.activity.unit).toBe('day');
	});

	it('lists every cached server with its plays, and ranks servers the bot left by id', () => {
		const stats = collectAdminStats(sources(), 'week', NOW);
		expect(stats.guilds.map(({ id, plays }) => [id, plays])).toEqual([
			['g1', 2],
			['g2', 0]
		]);
		expect(stats.topGuilds.map(({ id, name }) => [id, name])).toEqual([
			['g1', 'name-g1'],
			['gone', null]
		]);
	});

	it('describes each player with its channel and listeners', () => {
		const stats = collectAdminStats(
			sources({ players: [snapshot('song', ['next'], { guildId: 'g2' })] }),
			'week',
			NOW
		);
		expect(stats.players).toEqual([
			expect.objectContaining({
				channelName: 'General',
				listeners: 3,
				status: 'playing',
				title: 'song',
				upcoming: 1
			})
		]);
		expect(stats.overview).toMatchObject({ playingGuilds: 1, listeners: 3 });
	});

	it('groups the year by month', () => {
		const stats = collectAdminStats(sources(), 'year', NOW);
		expect(stats.activity.unit).toBe('month');
		expect(stats.activity.buckets.reduce((sum, bucket) => sum + bucket.plays, 0)).toBe(4);
	});
});
