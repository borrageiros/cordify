import { AppError } from '#lib/server/errors.ts';
import { OPTIONS } from '#lib/types/commands.ts';
import { equalizerPresetSchema, PRESET_LEVELS } from '#lib/types/equalizer.ts';
import { playerCommand } from './player-command.ts';

/** `/eq <preset>`: applies an equalizer preset. Levels set by hand are only on the web. */
export const eq = playerCommand(async (player, interaction, t) => {
	const preset = equalizerPresetSchema.safeParse(
		interaction.options.getString(OPTIONS.preset, true)
	);
	if (!preset.success) throw new AppError('INVALID_REQUEST', 'unknown equalizer preset');
	await player.setEqualizer(PRESET_LEVELS[preset.data]);
	return t('bot.equalizerSet', { preset: t(`equalizer.presets.${preset.data}`) });
});
