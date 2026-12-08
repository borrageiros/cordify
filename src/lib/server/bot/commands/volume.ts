import { OPTIONS } from '#lib/types/commands.ts';
import { playerCommand } from './player-command.ts';

/** `/volume <level>`: sets the volume. Discord already limits the level to 0–100. */
export const volume = playerCommand(async (player, interaction, t) => {
	await player.setVolume(interaction.options.getInteger(OPTIONS.level, true));
	return t('bot.volumeSet', { volume: player.snapshot().volume });
});
