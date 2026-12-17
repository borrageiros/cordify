/**
 * Slash command definitions, as sent to Discord, built from the command data in
 * `#lib/types/commands.ts`. No app dependencies, so the registration script can import it
 * without starting the app.
 *
 * Names are always English. Discord has no command aliases, so each alias is registered as
 * one more command that runs the same handler. Descriptions are translated.
 */
import {
	ApplicationCommandType,
	EntryPointCommandHandlerType,
	InteractionContextType,
	SlashCommandBuilder,
	type ApplicationCommandOptionBase,
	type LocalizationMap,
	type RESTPostAPIChatInputApplicationCommandsJSONBody,
	type RESTPostAPIPrimaryEntryPointApplicationCommandJSONBody
} from 'discord.js';
import type { MessageKey } from '#lib/i18n/dictionary.ts';
import { DEFAULT_LOCALE, LOCALES } from '#lib/i18n/locales.ts';
import { translate } from '#lib/i18n/translate.ts';
import {
	COMMAND_ALIASES,
	COMMAND_NAMES,
	COMMAND_OPTIONS,
	type CommandName,
	type OptionSpec
} from '#lib/types/commands.ts';
import { DISCORD_LOCALES } from '../locale.ts';

/** The text of `key` in the default locale, plus its translation for every Discord locale. */
function localized(key: MessageKey): { text: string; localizations: LocalizationMap } {
	const localizations: LocalizationMap = {};
	for (const locale of LOCALES) {
		for (const discordLocale of DISCORD_LOCALES[locale]) {
			localizations[discordLocale] = translate(locale, key);
		}
	}
	return { text: translate(DEFAULT_LOCALE, key), localizations };
}

function addOption(builder: SlashCommandBuilder, spec: OptionSpec): void {
	const description = localized(spec.description);
	const base = <T extends ApplicationCommandOptionBase>(option: T): T =>
		option
			.setName(spec.name)
			.setDescription(description.text)
			.setDescriptionLocalizations(description.localizations)
			.setRequired(!(spec.kind === 'string' && spec.optional === true));

	switch (spec.kind) {
		case 'string':
			builder.addStringOption((option) => base(option));
			return;
		case 'choice':
			builder.addStringOption((option) =>
				base(option).addChoices(
					...spec.choices.map((choice) => {
						const name = localized(choice.name);
						return { name: name.text, name_localizations: name.localizations, value: choice.value };
					})
				)
			);
			return;
		case 'integer':
			builder.addIntegerOption((option) => {
				const withMin = base(option).setMinValue(spec.min);
				return spec.max === undefined ? withMin : withMin.setMaxValue(spec.max);
			});
			return;
	}
}

function build(
	command: CommandName,
	name: string
): RESTPostAPIChatInputApplicationCommandsJSONBody {
	const description = localized(`commands.${command}.description`);
	const builder = new SlashCommandBuilder()
		.setName(name)
		.setDescription(description.text)
		.setDescriptionLocalizations(description.localizations)
		.setContexts(InteractionContextType.Guild);
	for (const spec of COMMAND_OPTIONS[command]) addOption(builder, spec);
	return builder.toJSON();
}

/** Every registered name (command or alias) and the command it runs. */
export const COMMAND_BY_NAME: ReadonlyMap<string, CommandName> = new Map(
	COMMAND_NAMES.flatMap((command) =>
		[command, ...COMMAND_ALIASES[command]].map((name) => [name, command] as const)
	)
);

/** The command run by a registered name, or `undefined` for unknown names. */
export function resolveCommand(name: string): CommandName | undefined {
	return COMMAND_BY_NAME.get(name);
}

/** Every command and alias, ready to register with Discord. */
export function commandsJson(): RESTPostAPIChatInputApplicationCommandsJSONBody[] {
	return [...COMMAND_BY_NAME].map(([name, command]) => build(command, name));
}

/** The name Discord gives the Entry Point command it creates when Activities are enabled. */
export const ENTRY_POINT_COMMAND_NAME = 'launch';

/**
 * The Activity's Entry Point command, which opens the web player inside Discord. Discord
 * launches the Activity itself, so the bot never handles it. A global bulk overwrite must
 * include it: Discord refuses one that would remove it (error 50240). It can only be global.
 */
export function entryPointCommandJson(): RESTPostAPIPrimaryEntryPointApplicationCommandJSONBody {
	const description = localized('commands.launch.description');
	return {
		type: ApplicationCommandType.PrimaryEntryPoint,
		name: ENTRY_POINT_COMMAND_NAME,
		description: description.text,
		description_localizations: description.localizations,
		handler: EntryPointCommandHandlerType.DiscordLaunchActivity,
		contexts: [InteractionContextType.Guild]
	};
}
