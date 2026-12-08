import { MessageFlags } from 'discord.js';
import type { CommandHandler } from '../command-context.ts';
import { lyricsEmbed } from '../embeds/lyrics-embed.ts';
import { AppError } from '#lib/server/errors.ts';

/** The guild's lyrics page, which follows the song. */
const LYRICS_PATH = '/lyrics';

/**
 * `/lyrics`: the current track's lyrics, to the caller only. Viewing does not require being in
 * the channel. The lookup may take longer than Discord waits for a reply, so it defers first.
 */
export const lyrics: CommandHandler = async (
	interaction,
	{ players, lyrics: finder, guildWebUrl, webLink, brandIconUrl, t }
) => {
	const current = players.find(interaction.guildId)?.snapshot().current ?? null;
	if (current === null) throw new AppError('NOTHING_PLAYING', 'no current track');
	await interaction.deferReply({ flags: MessageFlags.Ephemeral });
	const found = await finder.find(current.track);
	const webUrl = guildWebUrl(interaction.guildId, LYRICS_PATH);
	await interaction.editReply({
		embeds: [lyricsEmbed(current.track, found, t, webUrl, brandIconUrl)],
		components: webLink(interaction.guildId, LYRICS_PATH)
	});
};
