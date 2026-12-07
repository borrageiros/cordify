import type { Client } from 'discord.js';
import type { GuildSummary } from '#lib/types/user.ts';

/** Every guild the bot is in, from the gateway cache. */
export function botGuildSummaries(client: Client): GuildSummary[] {
	return client.guilds.cache.map((guild) => ({
		id: guild.id,
		name: guild.name,
		iconUrl: guild.iconURL({ size: 128 })
	}));
}
