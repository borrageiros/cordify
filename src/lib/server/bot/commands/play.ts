import { requireVoiceAccess } from '#lib/server/access/voice-access.ts';
import type { CommandHandler } from '../command-context.ts';
import { playlistQueuedEmbed, queuedEmbed, waitUntilMs } from '../embeds/queued-embeds.ts';
import { deleteLater, QUEUED_LIFETIME_MS } from '../transient-message.ts';
import { OPTIONS } from '#lib/types/commands.ts';

/**
 * `/play <query>`: joins the caller's channel if needed and queues the first result, or a whole
 * playlist. When playback starts, the reply is the guild's now-playing panel; otherwise it says
 * where the tracks went, for `QUEUED_LIFETIME_MS`.
 */
export const play: CommandHandler = async (
	interaction,
	{ players, voice, panels, brandIconUrl, webLink, t, log }
) => {
	const { guildId } = interaction;
	const voiceChannelId = requireVoiceAccess(
		voice,
		interaction.user.id,
		players.find(guildId)?.voiceChannelId ?? null
	);
	await interaction.deferReply();

	const result = await players.play({
		guildId,
		voiceChannelId,
		query: interaction.options.getString(OPTIONS.query, true),
		requester: { id: interaction.user.id, displayName: interaction.member.displayName }
	});

	if (result.startedPlaying) {
		const message = await interaction.editReply(panels.content(guildId));
		await panels.adopt(guildId, message);
		return;
	}

	const first = result.entries[0];
	const snapshot = players.find(guildId)?.snapshot();
	const embed =
		result.playlistName !== null || first === undefined || snapshot === undefined
			? playlistQueuedEmbed(result.playlistName ?? '', result.entries, t, brandIconUrl)
			: queuedEmbed(
					first,
					result.position,
					waitUntilMs(snapshot, result.position),
					t,
					brandIconUrl
				);
	await interaction.editReply({ embeds: [embed], components: webLink(guildId) });
	deleteLater(() => interaction.deleteReply(), QUEUED_LIFETIME_MS, log, { guildId });
};
