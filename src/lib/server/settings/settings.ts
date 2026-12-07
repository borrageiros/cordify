import { getDatabase } from '../db/db.ts';
import { singleton } from '../singleton.ts';
import { GuildSettingsRepository } from './guild-settings-repository.ts';

/** The app-wide guild settings. */
export function getGuildSettings(): GuildSettingsRepository {
	return singleton('guildSettings', () => new GuildSettingsRepository(getDatabase()));
}
