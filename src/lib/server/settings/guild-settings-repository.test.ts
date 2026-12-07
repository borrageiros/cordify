import { describe, expect, it } from 'vitest';
import { testDatabase } from '../db/test-helpers.ts';
import { GuildSettingsRepository } from './guild-settings-repository.ts';

describe('GuildSettingsRepository', () => {
	it('keeps autoplay off until turned on, per guild, across instances', () => {
		const { db } = testDatabase();
		const settings = new GuildSettingsRepository(db);
		expect(settings.autoplay('g')).toBe(false);

		settings.setAutoplay('g', true);

		expect(settings.autoplay('g')).toBe(true);
		expect(settings.autoplay('other')).toBe(false);
		expect(new GuildSettingsRepository(db).autoplay('g')).toBe(true);
	});
});
