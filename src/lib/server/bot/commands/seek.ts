import { AppError } from '#lib/server/errors.ts';
import { OPTIONS } from '#lib/types/commands.ts';
import { playerCommand } from './player-command.ts';
import { formatDuration } from '#lib/utils/format-duration.ts';
import { parseTimestamp } from '#lib/utils/parse-timestamp.ts';

/** `/seek <position>`: jumps to a time in the current track, typed as `1:30` or `90`. */
export const seek = playerCommand(async (player, interaction, t) => {
	const positionMs = parseTimestamp(interaction.options.getString(OPTIONS.position, true));
	if (positionMs === undefined) throw new AppError('INVALID_TIME', 'unreadable seek position');
	await player.seek(positionMs);
	return t('bot.seeked', { position: formatDuration(positionMs) });
});
