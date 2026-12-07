import { playerCommand } from './player-command.ts';

/** `/clear`: removes every upcoming track. The current one keeps playing. */
export const clear = playerCommand(async (player, _interaction, t) => {
	await player.clear();
	return t('bot.cleared');
});
