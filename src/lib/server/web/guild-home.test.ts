import { describe, expect, it } from 'vitest';
import { TrackCatalog } from '../catalog/track-catalog.ts';
import { testDatabase } from '../db/test-helpers.ts';
import { HistoryRepository } from '../history/history-repository.ts';
import { PlayStats } from '../history/play-stats.ts';
import { createLogger } from '../logger.ts';
import { entry } from '../player/test-helpers.ts';
import { guildHome, MOST_PLAYED_WINDOW_MS } from './guild-home.ts';

const silentLogger = createLogger('error', () => undefined);

describe('guildHome', () => {
	it('builds recent and most played sections with ids the catalog resolves', () => {
		const { db, tracks } = testDatabase();
		const history = new HistoryRepository(db, tracks, silentLogger);
		const catalog = new TrackCatalog();
		const now = MOST_PLAYED_WINDOW_MS * 2;
		history.record('g', entry('old'), 0);
		history.record('g', entry('a'), now - 2);
		history.record('g', entry('b'), now - 1);
		history.record('g', entry('a'), now);

		const home = guildHome(history, new PlayStats(db, silentLogger), catalog, 'g', now);

		expect(home.recent.map((item) => item.track.title)).toEqual(['a', 'b', 'old']);
		expect(home.mostPlayed.map((item) => item.track.title)).toEqual(['a', 'b']);
		const [first] = home.recent;
		expect(first && catalog.resolve([first.id])[0]?.title).toBe('a');
	});
});
