/** Data of the home page, where the user picks a server. */
import type { GuildSummary } from './user.ts';

/** What a guild's player is doing when the page loads. Not live: it is not updated afterwards. */
export type GuildActivity =
	| { readonly kind: 'silent' }
	| {
			readonly kind: 'playing' | 'paused';
			readonly title: string;
			readonly author: string;
			readonly artworkUrl: string | null;
	  };

/** A server on the home page, with what is playing there. */
export interface HomeGuild extends GuildSummary {
	readonly activity: GuildActivity;
}
