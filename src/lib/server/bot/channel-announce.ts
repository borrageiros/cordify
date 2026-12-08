import { escapeMarkdown, type Client } from 'discord.js';
import type { Logger } from '../logger.ts';
import { noticeEmbed } from './embeds/notice-embeds.ts';
import { webLinkRows } from './panel/web-link.ts';
import { guildTranslator } from './guild-translator.ts';
import type { AnnounceFailure } from './track-failure-announcer.ts';
import { deleteLater, FAILURE_LIFETIME_MS } from './transient-message.ts';

/**
 * Sends failure messages with the Discord client, in the guild's preferred language: they are
 * read by everyone in the channel, not by one user. Skips channels the bot cannot write to.
 * Each message links to the guild's page and is deleted after `FAILURE_LIFETIME_MS`.
 */
export function createChannelAnnounce(
	client: Client,
	guildWebUrl: (guildId: string) => string | null,
	log: Logger
): AnnounceFailure {
	return async (guildId, channelId, title) => {
		const channel = client.channels.cache.get(channelId);
		if (channel?.isSendable() !== true) return;
		const t = guildTranslator(client, guildId);
		const message = await channel.send({
			embeds: [noticeEmbed(t('bot.trackFailed', { title: escapeMarkdown(title) }))],
			components: webLinkRows(guildWebUrl(guildId), t)
		});
		deleteLater(() => message.delete(), FAILURE_LIFETIME_MS, log, { guildId, channelId });
	};
}
