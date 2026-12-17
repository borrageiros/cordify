import { ACTIVITY_ENABLED, DISCORD_CLIENT_ID, DISCORD_TOKEN, PUBLIC_URL } from '$app/env/private';
import { getHistory } from '../history/history.ts';
import { getNodeDirectory } from '../lavalink/nodes.ts';
import { logger } from '../logger.ts';
import { getLyrics } from '../lyrics/lyrics.ts';
import { getPlayerRegistry } from '../player/players.ts';
import { getGuildSettings } from '../settings/settings.ts';
import { singleton } from '../singleton.ts';
import { createBot, type Bot } from './bot.ts';

/** The app-wide bot. Call `start()` once at startup. */
export function getBot(): Bot {
	return singleton('bot', () =>
		createBot({
			token: DISCORD_TOKEN,
			clientId: DISCORD_CLIENT_ID,
			directory: getNodeDirectory(),
			registry: getPlayerRegistry(),
			history: getHistory(),
			settings: getGuildSettings(),
			publicUrl: PUBLIC_URL,
			activityEnabled: ACTIVITY_ENABLED,
			lyrics: getLyrics(),
			logger
		})
	);
}
