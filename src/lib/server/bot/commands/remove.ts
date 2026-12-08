import { escapeMarkdown } from 'discord.js';
import { OPTIONS } from '#lib/types/commands.ts';
import { playerCommand } from './player-command.ts';
import { upcomingAt } from './queue-position.ts';

/** `/remove <position>`: removes an upcoming track. */
export const remove = playerCommand(async (player, interaction, t) => {
	const entry = upcomingAt(player, interaction.options.getInteger(OPTIONS.position, true));
	await player.remove(entry.entryId);
	return t('bot.removed', { title: escapeMarkdown(entry.track.title) });
});
