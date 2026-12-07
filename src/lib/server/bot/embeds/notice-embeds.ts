import { EmbedBuilder } from 'discord.js';
import { EMBED_COLORS } from './embed-style.ts';

/** A one-line confirmation, such as "⏭️ Skipped.". */
export function noticeEmbed(text: string): EmbedBuilder {
	return new EmbedBuilder().setColor(EMBED_COLORS.accent).setDescription(text);
}

/** A one-line error, sent privately to whoever caused it. */
export function errorEmbed(text: string): EmbedBuilder {
	return new EmbedBuilder().setColor(EMBED_COLORS.danger).setDescription(`❌ ${text}`);
}
