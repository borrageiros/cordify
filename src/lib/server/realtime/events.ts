import { logger } from '../logger.ts';
import { getPlayerRegistry } from '../player/players.ts';
import { singleton } from '../singleton.ts';
import { GuildEventHub } from './guild-event-hub.ts';

/** The app-wide hub of guild events for the web. */
export function getGuildEvents(): GuildEventHub {
	return singleton('guildEvents', () => new GuildEventHub(getPlayerRegistry(), logger));
}
