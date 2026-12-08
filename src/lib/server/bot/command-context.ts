import type { ChatInputCommandInteraction } from 'discord.js';
import type { GuildVoiceView } from '../access/voice-access.ts';
import type { Logger } from '../logger.ts';
import type { LyricsService } from '../lyrics/lyrics-service.ts';
import type { PlayerService } from '../player/player-service.ts';
import type { RadioBuilder } from '../recommendations/radio.ts';
import type { ActionRowBuilder, ButtonBuilder } from 'discord.js';
import type { NowPlayingPanels } from './panel/now-playing-panels.ts';
import type { MessageKey } from '#lib/i18n/dictionary.ts';
import type { MessageParams } from '#lib/i18n/translate.ts';

export type GuildCommandInteraction = ChatInputCommandInteraction<'cached'>;

/** What a command needs besides the interaction itself. */
export interface CommandContext {
	readonly players: PlayerService;
	readonly voice: GuildVoiceView;
	/** The guild's now-playing panel, which `/play` creates. */
	readonly panels: NowPlayingPanels;
	readonly lyrics: LyricsService;
	readonly radio: RadioBuilder;
	/**
	 * A guild page on the web, such as `/lyrics` under the guild, or `null` without a public URL.
	 * @param path empty for the guild's home.
	 */
	readonly guildWebUrl: (guildId: string, path?: string) => string | null;
	/**
	 * The row with the button that opens the guild's page (or `path` under it) on the web, for
	 * every reply; no rows without a public URL.
	 */
	readonly webLink: (guildId: string, path?: string) => ActionRowBuilder<ButtonBuilder>[];
	/** The app logo for embed headers, or `null` without a public URL to load it from. */
	readonly brandIconUrl: string | null;
	/** For failures that happen after the reply, such as deleting it later. */
	readonly log: Logger;
	/** Translates into the locale of the user who ran the command. */
	readonly t: (key: MessageKey, params?: MessageParams) => string;
}

export type CommandHandler = (
	interaction: GuildCommandInteraction,
	context: CommandContext
) => Promise<void>;
