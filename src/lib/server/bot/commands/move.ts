import { escapeMarkdown } from 'discord.js';
import { OPTIONS } from '#lib/types/commands.ts';
import { playerCommand } from './player-command.ts';
import { positionOf, upcomingAt } from './queue-position.ts';

/** `/move <from> <to>`: moves an upcoming track. Positions past the end move it to the end. */
export const move = playerCommand(async (player, interaction, t) => {
	const entry = upcomingAt(player, interaction.options.getInteger(OPTIONS.from, true));
	await player.move(entry.entryId, interaction.options.getInteger(OPTIONS.to, true) - 1);
	return t('bot.moved', {
		title: escapeMarkdown(entry.track.title),
		position: positionOf(player, entry.entryId) ?? '?'
	});
});
