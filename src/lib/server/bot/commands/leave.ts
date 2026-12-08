import { playerCommand } from './player-command.ts';

/** `/leave`: disconnects the bot from the voice channel, which destroys the player and its queue. */
export const leave = playerCommand(async (_player, interaction, t, players) => {
	await players.leave(interaction.guildId, 'leave command');
	return t('bot.left');
});
