/** The signed-in user, as the web shows it. */
export interface SessionUser {
	readonly id: string;
	readonly username: string;
	/** Global display name, or the username when the user has none. */
	readonly displayName: string;
	readonly avatarUrl: string;
}

/** A guild the user shares with the bot. */
export interface GuildSummary {
	readonly id: string;
	readonly name: string;
	readonly iconUrl: string | null;
}

/** The voice channel the user is in, in a guild they share with the bot. */
export interface VoicePresence {
	readonly guild: GuildSummary;
	readonly channelName: string;
}
