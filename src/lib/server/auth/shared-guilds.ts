import type { GuildSummary } from '#lib/types/user.ts';

/** Guilds the user is in and the bot is too, sorted by name. */
export function sharedGuilds(
	userGuildIds: ReadonlySet<string>,
	botGuilds: readonly GuildSummary[]
): GuildSummary[] {
	return botGuilds
		.filter((guild) => userGuildIds.has(guild.id))
		.toSorted((a, b) => a.name.localeCompare(b.name));
}
