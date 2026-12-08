/** Server names and icons for the stats pages, from the bot's gateway cache. */
import { getBot } from '../bot/bots.ts';
import type { GuildLookup } from './user-stats.ts';

const ICON_SIZE_PX = 64;

/** Looks servers up among those the bot is in now; any other is `undefined`. */
export function gatewayGuildLookup(): GuildLookup {
	const { client } = getBot();
	return (guildId) => {
		const guild = client.guilds.cache.get(guildId);
		if (guild === undefined) return undefined;
		return { id: guild.id, name: guild.name, iconUrl: guild.iconURL({ size: ICON_SIZE_PX }) };
	};
}
