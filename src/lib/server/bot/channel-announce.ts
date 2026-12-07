import { escapeMarkdown, type Client } from 'discord.js';
import { noticeEmbed } from './embeds/notice-embeds.ts';
import { guildTranslator } from './guild-translator.ts';
import type { AnnounceFailure } from './track-failure-announcer.ts';

/**
 * Sends failure messages with the Discord client, in the guild's preferred language: they are
 * read by everyone in the channel, not by one user. Skips channels the bot cannot write to.
 */
export function createChannelAnnounce(client: Client): AnnounceFailure {
	return async (guildId, channelId, title) => {
		const channel = client.channels.cache.get(channelId);
		if (channel?.isSendable() !== true) return;
		const t = guildTranslator(client, guildId);
		await channel.send({
			embeds: [noticeEmbed(t('bot.trackFailed', { title: escapeMarkdown(title) }))]
		});
	};
}
