import { describe, expect, it } from 'vitest';
import { testDatabase } from '../db/test-helpers.ts';
import { createLogger } from '../logger.ts';
import { entry } from '../player/test-helpers.ts';
import { HistoryRepository } from './history-repository.ts';

const silentLogger = createLogger('error', () => undefined);

function setup(): HistoryRepository {
	const { db, tracks } = testDatabase();
	return new HistoryRepository(db, tracks, silentLogger);
}

const titles = (played: readonly { track: { title: string } }[]): string[] =>
	played.map((item) => item.track.title);

describe('HistoryRepository', () => {
	it('lists recent tracks once each, newest first', () => {
		const history = setup();
		history.record('g', entry('a'), 1);
		history.record('g', entry('b'), 2);
		history.record('g', entry('a'), 3);

		const recent = history.recent('g', 10);

		expect(titles(recent)).toEqual(['a', 'b']);
		expect(recent[0]).toMatchObject({ playCount: 2, lastPlayedAt: 3 });
	});

	it('ranks the most played tracks since a time', () => {
		const history = setup();
		history.record('g', entry('old'), 1);
		history.record('g', entry('old'), 2);
		history.record('g', entry('old'), 3);
		history.record('g', entry('a'), 10);
		history.record('g', entry('b'), 11);
		history.record('g', entry('b'), 12);

		expect(titles(history.mostPlayed('g', 10, 10))).toEqual(['b', 'a']);
		expect(titles(history.mostPlayed('g', 0, 1))).toEqual(['old']);
	});

	it('keeps each guild apart', () => {
		const history = setup();
		history.record('g', entry('a'), 1);
		history.record('other', entry('b'), 2);

		expect(titles(history.recent('g', 10))).toEqual(['a']);
	});

	it('honours the limit', () => {
		const history = setup();
		for (const [index, title] of ['a', 'b', 'c'].entries())
			history.record('g', entry(title), index);

		expect(titles(history.recent('g', 2))).toEqual(['c', 'b']);
	});

	it('prunes old plays and the tracks left without plays', () => {
		const history = setup();
		history.record('g', entry('old'), 1);
		history.record('g', entry('new'), 100);

		expect(history.prune(50)).toBe(1);
		expect(titles(history.recent('g', 10))).toEqual(['new']);
	});
});
