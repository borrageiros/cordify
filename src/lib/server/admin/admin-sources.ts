/** Gathers the live sources of the admin statistics from the app's singletons. */
import { getAuth } from '../auth/auth.ts';
import { getBot } from '../bot/bots.ts';
import { channelName, humansInChannel } from '../discord/voice-view.ts';
import { getPlayStats } from '../history/history.ts';
import { getFavorites, getPlaylists } from '../library/library.ts';
import { getPlayerRegistry } from '../player/players.ts';
import type { AdminSources } from './admin-stats.ts';

const ICON_SIZE_PX = 64;

export function adminSources(): AdminSources {
	const bot = getBot();
	const { client } = bot;
	return {
		history: getPlayStats(),
		guilds: client.guilds.cache.map((guild) => ({
			id: guild.id,
			name: guild.name,
			iconUrl: guild.iconURL({ size: ICON_SIZE_PX }),
			memberCount: guild.memberCount,
			joinedAt: guild.joinedTimestamp
		})),
		players: getPlayerRegistry()
			.all()
			.map((player) => player.snapshot()),
		voiceChannel: (guildId, channelId) => {
			const guild = client.guilds.cache.get(guildId);
			return {
				name: channelName(client, guildId, channelId),
				listeners: guild === undefined ? 0 : humansInChannel(guild, channelId)
			};
		},
		nodes: bot.nodes(),
		sessions: getAuth().activeSessions(),
		favorites: getFavorites().countAll(),
		playlists: getPlaylists().countAll(),
		uptimeMs: Math.round(process.uptime() * 1000),
		memoryBytes: process.memoryUsage().rss
	};
}
