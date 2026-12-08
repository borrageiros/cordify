import { AppError } from '#lib/server/errors.ts';
import { OPTIONS } from '#lib/types/commands.ts';
import { playerCommand } from './player-command.ts';
import { loopModeSchema } from '#lib/types/player.ts';

/** `/loop <mode>`: repeats nothing, the current track, or the whole queue. */
export const loop = playerCommand(async (player, interaction, t) => {
	const mode = loopModeSchema.safeParse(interaction.options.getString(OPTIONS.mode, true));
	if (!mode.success) throw new AppError('INVALID_REQUEST', 'unknown loop mode');
	await player.setLoop(mode.data);
	return t(`bot.loop.${mode.data}`);
});
