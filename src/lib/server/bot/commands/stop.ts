import { playerCommand } from './player-command.ts';

/** `/stop`: stops playback and empties the queue. The bot stays in the channel. */
export const stop = playerCommand(async (player, _interaction, t) => {
	await player.stop();
	return t('bot.stopped');
});
