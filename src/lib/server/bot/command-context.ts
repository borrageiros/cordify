import type { ChatInputCommandInteraction } from 'discord.js';
import type { GuildVoiceView } from '../access/voice-access.ts';
import type { Logger } from '../logger.ts';
import type { PlayerService } from '../player/player-service.ts';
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
