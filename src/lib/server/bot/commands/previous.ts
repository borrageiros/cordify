import { playerCommand } from './player-command.ts';

/** `/previous`: restarts the current track if it is well under way, otherwise plays the previous one. */
export const previous = playerCommand(async (player, _interaction, t) => {
	await player.previous();
	return t('bot.wentBack');
});
