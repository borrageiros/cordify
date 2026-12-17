/**
 * The buttons that open the guild's page: on the web, under every message of the bot, and
 * inside Discord as an Activity, under the now-playing panel.
 */
import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import type { Translate } from '../embeds/embed-style.ts';
import { APP_NAME } from '#lib/brand.ts';

/** Custom id of the button that launches the Activity. */
export const LAUNCH_ACTIVITY_CUSTOM_ID = 'activity:launch';

/**
 * A row with the link button and, with `canLaunchActivity`, the button that opens the
 * Activity. No rows when neither applies.
 * @param webUrl the page to open, usually the guild's, or `null` without a public URL.
 * @param canLaunchActivity whether Activities are enabled for the app (`ACTIVITY_ENABLED`).
 */
export function webLinkRows(
	webUrl: string | null,
	t: Translate,
	canLaunchActivity = false
): ActionRowBuilder<ButtonBuilder>[] {
	const buttons: ButtonBuilder[] = [];
	if (webUrl !== null) {
		buttons.push(
			new ButtonBuilder()
				.setStyle(ButtonStyle.Link)
				.setURL(webUrl)
				.setLabel(t('bot.openWeb', { app: APP_NAME }))
		);
	}
	if (canLaunchActivity) {
		buttons.push(
			new ButtonBuilder()
				.setStyle(ButtonStyle.Secondary)
				.setCustomId(LAUNCH_ACTIVITY_CUSTOM_ID)
				.setLabel(t('bot.openActivity'))
		);
	}
	if (buttons.length === 0) return [];
	return [new ActionRowBuilder<ButtonBuilder>().addComponents(...buttons)];
}
