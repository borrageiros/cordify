import type { Client } from 'discord.js';
import type { Translate } from './embeds/embed-style.ts';
import { toAppLocale } from './locale.ts';
import { translate } from '#lib/i18n/translate.ts';

/**
 * Translates into a guild's preferred language, for messages the whole channel reads (the
 * panel, announcements) rather than replies to one user.
 */
export function guildTranslator(client: Client, guildId: string): Translate {
	const locale = toAppLocale(client.guilds.cache.get(guildId)?.preferredLocale ?? '');
	return (key, params) => translate(locale, key, params);
}
