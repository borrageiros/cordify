import { MessageFlags, type RepliableInteraction } from 'discord.js';
import { AppError, toErrorCode } from '../errors.ts';
import type { Logger } from '../logger.ts';
import type { CommandContext } from './command-context.ts';
import { errorEmbed } from './embeds/notice-embeds.ts';

/**
 * Tells the user that their command failed, privately. A deferred public reply is replaced by
 * a private follow-up, since a reply cannot change its visibility.
 */
export async function replyError(
	interaction: RepliableInteraction,
	error: unknown,
	t: CommandContext['t'],
	log: Logger
): Promise<void> {
	if (!(error instanceof AppError)) {
		log.error('command failed', { guildId: interaction.guildId, error });
	}
	const params = error instanceof AppError ? error.params : {};
	const reply = {
		embeds: [errorEmbed(t(`errors.${toErrorCode(error)}`, params))],
		flags: MessageFlags.Ephemeral
	} as const;

	try {
		if (interaction.deferred || interaction.replied) {
			if (interaction.deferred && !interaction.ephemeral) await interaction.deleteReply();
			await interaction.followUp(reply);
		} else {
			await interaction.reply(reply);
		}
	} catch (replyFailure) {
		log.warn('could not report command error', {
			guildId: interaction.guildId,
			error: replyFailure
		});
	}
}
