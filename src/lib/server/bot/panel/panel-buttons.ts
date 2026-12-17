/**
 * The buttons under the now-playing panel: player controls, plus a link to the guild's page
 * on the web. A button's custom id names its control, so any panel message works with them.
 */
import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import type { Translate } from '../embeds/embed-style.ts';
import { webLinkRows } from './web-link.ts';
import type { PlayerSnapshot } from '#lib/types/player.ts';

export const PANEL_CONTROLS = ['previous', 'toggle', 'skip', 'stop', 'loop'] as const;
export type PanelControl = (typeof PANEL_CONTROLS)[number];

/** Prefix of the panel's custom ids, to tell them apart from other components. */
const CUSTOM_ID_PREFIX = 'panel:';

const LOOP_EMOJI = { off: '🔁', queue: '🔁', track: '🔂' } as const;

export function panelCustomId(control: PanelControl): string {
	return `${CUSTOM_ID_PREFIX}${control}`;
}

/** The control a custom id stands for, or `undefined` if it is not a panel button. */
export function parsePanelCustomId(customId: string): PanelControl | undefined {
	if (!customId.startsWith(CUSTOM_ID_PREFIX)) return undefined;
	const control = customId.slice(CUSTOM_ID_PREFIX.length);
	return PANEL_CONTROLS.find((candidate) => candidate === control);
}

function controlButton(control: PanelControl, emoji: string): ButtonBuilder {
	return new ButtonBuilder().setCustomId(panelCustomId(control)).setEmoji(emoji);
}

/**
 * The rows of buttons for the panel. Controls only while a track is loaded; the web link
 * always, like every message of the bot, also once the player is gone (`snapshot` is `null`),
 * with the button that opens the Activity beside it.
 * @param webUrl the guild's page, or `null` when the app has no public URL.
 * @param canLaunchActivity whether Activities are enabled for the app (`ACTIVITY_ENABLED`).
 */
export function panelComponents(
	snapshot: PlayerSnapshot | null,
	webUrl: string | null,
	t: Translate,
	canLaunchActivity = false
): ActionRowBuilder<ButtonBuilder>[] {
	const linkRows = webLinkRows(webUrl, t, canLaunchActivity);
	if (snapshot === null) return linkRows;
	const rows: ActionRowBuilder<ButtonBuilder>[] = [];

	if (snapshot.current !== null) {
		const paused = snapshot.status === 'paused';
		rows.push(
			new ActionRowBuilder<ButtonBuilder>().addComponents(
				controlButton('previous', '⏮️')
					.setStyle(ButtonStyle.Secondary)
					.setDisabled(!snapshot.hasPrevious),
				controlButton('toggle', paused ? '▶️' : '⏸️').setStyle(ButtonStyle.Primary),
				controlButton('skip', '⏭️').setStyle(ButtonStyle.Secondary),
				controlButton('stop', '⏹️').setStyle(ButtonStyle.Danger),
				// Highlighted while some repeat is on.
				controlButton('loop', LOOP_EMOJI[snapshot.loop]).setStyle(
					snapshot.loop === 'off' ? ButtonStyle.Secondary : ButtonStyle.Success
				)
			)
		);
	}
	return [...rows, ...linkRows];
}
