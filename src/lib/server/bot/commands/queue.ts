import { MessageFlags } from 'discord.js';
import type { CommandHandler } from '../command-context.ts';
import { queueEmbed } from '../embeds/queue-embed.ts';

/** `/queue`: shows the queue to the caller only. Viewing does not require being in the channel. */
export const queue: CommandHandler = async (interaction, { players, brandIconUrl, webLink, t }) => {
	const snapshot = players.find(interaction.guildId)?.snapshot();
	await interaction.reply({
		embeds: [queueEmbed(snapshot, t, brandIconUrl)],
		components: webLink(interaction.guildId),
		flags: MessageFlags.Ephemeral
	});
};
