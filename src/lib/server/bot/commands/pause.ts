import { playerCommand } from './player-command.ts';

/** `/pause`: pauses the current track. */
export const pause = playerCommand(async (player, _interaction, t) => {
	await player.pause();
	return t('bot.paused');
});
