import { playerCommand } from './player-command.ts';

/** `/resume`: resumes a paused track. */
export const resume = playerCommand(async (player, _interaction, t) => {
	await player.resume();
	return t('bot.resumed');
});
