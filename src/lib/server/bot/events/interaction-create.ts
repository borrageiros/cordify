import type { ButtonInteraction, ChatInputCommandInteraction, Interaction } from 'discord.js';
import { guildVoiceView } from '#lib/server/discord/voice-view.ts';
import type { Logger } from '#lib/server/logger.ts';
import type { LyricsService } from '#lib/server/lyrics/lyrics-service.ts';
import type { RadioBuilder } from '#lib/server/recommendations/radio.ts';
import type { PlayerService } from '#lib/server/player/player-service.ts';
import type { CommandContext } from '../command-context.ts';
import { resolveCommand } from '../commands/definitions.ts';
import { COMMAND_HANDLERS } from '../commands/handlers.ts';
import { toAppLocale } from '../locale.ts';
import type { NowPlayingPanels } from '../panel/now-playing-panels.ts';
import { handlePanelButton } from '../panel/panel-button.ts';
import { parsePanelCustomId } from '../panel/panel-buttons.ts';
import { LAUNCH_ACTIVITY_CUSTOM_ID, webLinkRows } from '../panel/web-link.ts';
import { replyError } from '../reply-error.ts';
import type { TrackFailureAnnouncer } from '../track-failure-announcer.ts';
import { translate } from '#lib/i18n/translate.ts';

export interface InteractionDeps {
	readonly players: PlayerService;
	readonly panels: NowPlayingPanels;
	readonly brandIconUrl: string | null;
	readonly lyrics: LyricsService;
	readonly radio: RadioBuilder;
	readonly guildWebUrl: CommandContext['guildWebUrl'];
	readonly announcer: TrackFailureAnnouncer;
	readonly log: Logger;
}

function contextFor(
	interaction: ChatInputCommandInteraction<'cached'> | ButtonInteraction<'cached'>,
	{ players, panels, brandIconUrl, lyrics, radio, guildWebUrl, log }: InteractionDeps
): CommandContext {
	const locale = toAppLocale(interaction.locale);
	return {
		players,
		panels,
		brandIconUrl,
		lyrics,
		radio,
		guildWebUrl,
		webLink: (guildId, path) =>
			webLinkRows(guildWebUrl(guildId, path), (key, params) => translate(locale, key, params)),
		log,
		voice: guildVoiceView(interaction.guild),
		t: (key, params) => translate(locale, key, params)
	};
}

/**
 * Runs the slash command or the panel button of an interaction, or launches the Activity for
 * its button. They only exist in guilds.
 * The channel used becomes the one where the guild's failed tracks are announced.
 */
export function createInteractionHandler(
	deps: InteractionDeps
): (interaction: Interaction) => Promise<void> {
	return async (interaction) => {
		if (!interaction.inCachedGuild()) return;

		if (interaction.isButton()) {
			// Discord opens the Activity itself; the web checks access once it is open.
			if (interaction.customId === LAUNCH_ACTIVITY_CUSTOM_ID) {
				await interaction
					.launchActivity()
					.catch((error: unknown) =>
						replyError(interaction, error, contextFor(interaction, deps), deps.log)
					);
				return;
			}
			const control = parsePanelCustomId(interaction.customId);
			if (control === undefined) return;
			deps.announcer.useChannel(interaction.guildId, interaction.channelId);
			const context = contextFor(interaction, deps);
			await handlePanelButton(interaction, control, context).catch((error: unknown) =>
				replyError(interaction, error, context, deps.log)
			);
			return;
		}

		if (!interaction.isChatInputCommand()) return;
		const command = resolveCommand(interaction.commandName);
		if (command === undefined) return;
		deps.announcer.useChannel(interaction.guildId, interaction.channelId);
		const context = contextFor(interaction, deps);
		try {
			await COMMAND_HANDLERS[command](interaction, context);
		} catch (error) {
			await replyError(interaction, error, context, deps.log);
		}
	};
}
