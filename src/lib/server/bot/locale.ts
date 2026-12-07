import type { Locale as DiscordLocale } from 'discord.js';
import { DEFAULT_LOCALE, matchLocale, type Locale } from '#lib/i18n/locales.ts';

/** Discord locales that map to each app locale, for command localizations. */
export const DISCORD_LOCALES: Readonly<Record<Locale, readonly `${DiscordLocale}`[]>> = {
	en: ['en-US', 'en-GB'],
	es: ['es-ES', 'es-419']
};

/** The app locale for a Discord locale such as `es-ES`, falling back to the default. */
export function toAppLocale(discordLocale: string): Locale {
	return matchLocale(discordLocale) ?? DEFAULT_LOCALE;
}
