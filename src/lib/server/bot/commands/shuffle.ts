import { playerCommand } from './player-command.ts';

/** `/shuffle`: shuffles the upcoming tracks. */
export const shuffle = playerCommand(async (player, _interaction, t) => {
	await player.shuffle();
	return t('bot.shuffled');
});
