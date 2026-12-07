import { playerCommand } from './player-command.ts';

/** `/skip`: plays the next track. */
export const skip = playerCommand(async (player, _interaction, t) => {
	await player.skip();
	return t('bot.skipped');
});
