import { describe, expect, it, vi } from 'vitest';
import { testDatabase } from '../db/test-helpers.ts';
import { HistoryRepository } from '../history/history-repository.ts';
import { createLogger } from '../logger.ts';
import type { AudioProvider } from '../player/audio-provider.ts';
import { entry, track } from '../player/test-helpers.ts';
import { RELATED_TTL_MS, Recommender } from './recommender.ts';

const silentLogger = createLogger('error', () => undefined);

function setup(relatedBySeed: Record<string, string[]>) {
	const { db, tracks } = testDatabase();
	const history = new HistoryRepository(db, tracks, silentLogger);
	const related = vi.fn<AudioProvider['related']>((_guildId, seed) =>
		Promise.resolve((relatedBySeed[seed.title] ?? []).map((title) => track(title)))
	);
	const clock = { now: 0 };
	const recommender = new Recommender({ related }, history, () => clock.now);
	return { history, related, recommender, clock };
}

const titles = (tracks: readonly { title: string }[]): string[] => tracks.map((t) => t.title);

describe('Recommender', () => {
	it("mixes tracks related to the guild's last plays, leaving out what was played", async () => {
		const { history, recommender } = setup({ a: ['a1', 'b', 'a2'], b: ['b1', 'a1'] });
		history.record('g', entry('a'), 1);
		history.record('g', entry('b'), 2);

		expect(titles(await recommender.forGuild('g'))).toEqual(['b1', 'a1', 'a2']);
	});

	it('recommends nothing for a guild without history', async () => {
		const { recommender } = setup({});

		expect(await recommender.forGuild('g')).toEqual([]);
	});

	it('suggests a limited batch to play after a track', async () => {
		const { recommender } = setup({ a: ['x', 'y', 'z'] });

		expect(titles(await recommender.after('g', track('a'), 2))).toEqual(['x', 'y']);
	});

	it('reuses related tracks for a while, then asks again', async () => {
		const { related, recommender, clock } = setup({ a: ['x'] });
		await recommender.after('g', track('a'), 5);
		await recommender.after('other', track('a'), 5);
		expect(related).toHaveBeenCalledOnce();

		clock.now = RELATED_TTL_MS;
		await recommender.after('g', track('a'), 5);
		expect(related).toHaveBeenCalledTimes(2);
	});

	it('does not keep empty answers', async () => {
		const { related, recommender } = setup({});
		await recommender.after('g', track('a'), 5);
		await recommender.after('g', track('a'), 5);

		expect(related).toHaveBeenCalledTimes(2);
	});
});
