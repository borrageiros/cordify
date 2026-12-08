import { AppError } from '#lib/server/errors.ts';
import { OPTIONS } from '#lib/types/commands.ts';
import { isSleepDuration, SLEEP_MINUTES, sleepChoiceSchema } from '#lib/types/sleep-timer.ts';
import { playerCommand } from './player-command.ts';

/** `/sleep <when>`: makes the bot leave after a while, at the end of the song, or never. */
export const sleep = playerCommand(async (player, interaction, t) => {
	const choice = sleepChoiceSchema.safeParse(interaction.options.getString(OPTIONS.when, true));
	if (!choice.success) throw new AppError('INVALID_REQUEST', 'unknown sleep timer choice');
	await player.setSleepTimer(choice.data);
	if (isSleepDuration(choice.data)) {
		return t('bot.sleepSet.duration', { minutes: SLEEP_MINUTES[choice.data] });
	}
	return t(`bot.sleepSet.${choice.data}`);
});
