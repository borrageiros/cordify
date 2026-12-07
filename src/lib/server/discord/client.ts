import { Client, GatewayIntentBits } from 'discord.js';

/**
 * Creates the Discord client with the only intents the bot needs:
 * - `Guilds`: guilds, channels and slash command interactions.
 * - `GuildVoiceStates`: who is in which voice channel, for access checks and leaving empty channels.
 */
export function createDiscordClient(): Client {
	return new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates] });
}
