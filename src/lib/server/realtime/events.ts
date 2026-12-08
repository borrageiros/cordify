import { getBot } from '../bot/bots.ts';
import { channelName } from '../discord/voice-view.ts';
import { logger } from '../logger.ts';
import { getPlayerRegistry } from '../player/players.ts';
import { singleton } from '../singleton.ts';
import { GuildEventHub } from './guild-event-hub.ts';

/** The app-wide hub of guild events for the web. Channel names come from the bot's cache. */
export function getGuildEvents(): GuildEventHub {
	return singleton(
		'guildEvents',
		() =>
			new GuildEventHub(getPlayerRegistry(), logger, (guildId, channelId) =>
				channelName(getBot().client, guildId, channelId)
			)
	);
}
