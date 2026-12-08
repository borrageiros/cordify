import { AppError } from '#lib/server/errors.ts';
import { OPTIONS } from '#lib/types/commands.ts';
import { effectPresetSchema, PRESET_EFFECTS } from '#lib/types/effects.ts';
import { playerCommand } from './player-command.ts';

/** `/effect <preset>`: applies an effect preset. Speed and pitch set by hand are only on the web. */
export const effect = playerCommand(async (player, interaction, t) => {
	const preset = effectPresetSchema.safeParse(interaction.options.getString(OPTIONS.preset, true));
	if (!preset.success) throw new AppError('INVALID_REQUEST', 'unknown effect preset');
	await player.setEffects(PRESET_EFFECTS[preset.data]);
	return t('bot.effectSet', { preset: t(`effects.presets.${preset.data}`) });
});
