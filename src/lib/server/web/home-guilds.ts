import type { GuildActivity, HomeGuild } from '#lib/types/home.ts';
import type { PlayerSnapshot } from '#lib/types/player.ts';
import type { GuildSummary } from '#lib/types/user.ts';

/** Order of the home page's servers: playing first, then paused, then silent. */
const ACTIVITY_ORDER: Readonly<Record<GuildActivity['kind'], number>> = {
	playing: 0,
	paused: 1,
	silent: 2
};

/** What a guild's player is doing; `silent` when it has no player or nothing loaded. */
export function activityOf(snapshot: PlayerSnapshot | undefined): GuildActivity {
	if (snapshot === undefined || snapshot.current === null || snapshot.status === 'idle') {
		return { kind: 'silent' };
	}
	const { title, author, artworkUrl } = snapshot.current.track;
	return { kind: snapshot.status, title, author, artworkUrl };
}

/**
 * The servers of the home page, each with its activity, the ones playing music first. The
 * order of `guilds` is kept within each group.
 */
export function homeGuilds(
	guilds: readonly GuildSummary[],
	snapshotOf: (guildId: string) => PlayerSnapshot | undefined
): HomeGuild[] {
	return guilds
		.map((guild) => ({ ...guild, activity: activityOf(snapshotOf(guild.id)) }))
		.sort((a, b) => ACTIVITY_ORDER[a.activity.kind] - ACTIVITY_ORDER[b.activity.kind]);
}
