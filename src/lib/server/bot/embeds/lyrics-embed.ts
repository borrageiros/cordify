import { EmbedBuilder, escapeMarkdown } from 'discord.js';
import { brandedAuthor, EMBED_COLORS, embedTitle, type Translate } from './embed-style.ts';
import { lyricsText, type Lyrics } from '#lib/types/lyrics.ts';
import type { Track } from '#lib/types/player.ts';

/** Discord's limit for an embed description. */
export const MAX_DESCRIPTION_LENGTH = 4096;
const ELLIPSIS = '…';

/**
 * `/lyrics`: the current track's lyrics as text. Long lyrics are cut to fit an embed, ending
 * with a note that the rest is on the web when there is a link to it.
 * @param webUrl the guild's lyrics page, or `null` without a public URL.
 */
export function lyricsEmbed(
	track: Track,
	lyrics: Lyrics,
	t: Translate,
	webUrl: string | null,
	iconUrl: string | null = null
): EmbedBuilder {
	const embed = new EmbedBuilder()
		.setColor(EMBED_COLORS.accent)
		.setAuthor(brandedAuthor(escapeMarkdown(track.author), iconUrl))
		.setTitle(embedTitle(track.title))
		.setFooter({ text: t('web.lyrics.source') });
	if (webUrl !== null) embed.setURL(webUrl);
	if (track.artworkUrl !== null) embed.setThumbnail(track.artworkUrl);

	const lines = lyricsText(lyrics);
	if (lines.length === 0) {
		const key = lyrics.kind === 'instrumental' ? 'web.lyrics.instrumental' : 'web.lyrics.notFound';
		return embed.setDescription(t(key));
	}
	const full = escapeMarkdown(lines.join('\n'));
	if (full.length <= MAX_DESCRIPTION_LENGTH) return embed.setDescription(full);

	const note = webUrl === null ? ELLIPSIS : `${ELLIPSIS}\n\n${t('bot.lyricsTruncated')}`;
	const cut = full.slice(0, MAX_DESCRIPTION_LENGTH - note.length);
	// Ends on a whole line, so no word is cut in half.
	const lastBreak = cut.lastIndexOf('\n');
	return embed.setDescription(`${lastBreak > 0 ? cut.slice(0, lastBreak) : cut}${note}`);
}
