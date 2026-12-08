/** The button that opens the guild's page on the web, under every message of the bot. */
import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import type { Translate } from '../embeds/embed-style.ts';
import { APP_NAME } from '#lib/brand.ts';

/**
 * A row with the link button, or no rows when the app has no public URL to link to.
 * @param webUrl the page to open, usually the guild's, or `null` without a public URL.
 */
export function webLinkRows(
	webUrl: string | null,
	t: Translate
): ActionRowBuilder<ButtonBuilder>[] {
	if (webUrl === null) return [];
	return [
		new ActionRowBuilder<ButtonBuilder>().addComponents(
			new ButtonBuilder()
				.setStyle(ButtonStyle.Link)
				.setURL(webUrl)
				.setLabel(t('bot.openWeb', { app: APP_NAME }))
		)
	];
}
