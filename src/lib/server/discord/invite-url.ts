import { DISCORD_ORIGIN } from '../auth/discord-oauth.ts';

/**
 * Permissions the bot asks for when invited: view channels, send messages, embed links, connect
 * and speak. The same set the README's invite link uses.
 */
export const BOT_PERMISSIONS = '3165184';

/** Link that adds the bot, with its slash commands, to a server the user manages. */
export function botInviteUrl(clientId: string): string {
	const params = new URLSearchParams({
		client_id: clientId,
		scope: 'bot applications.commands',
		permissions: BOT_PERMISSIONS
	});
	return `${DISCORD_ORIGIN}/oauth2/authorize?${params.toString()}`;
}
