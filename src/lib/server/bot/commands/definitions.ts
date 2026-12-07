/**
 * Slash command definitions, as sent to Discord. Data only, with no app dependencies, so the
 * registration script can import it without starting the app.
 *
 * Names are always English. Discord has no command aliases, so each alias is registered as
 * one more command that runs the same handler. Descriptions are translated.
 */
import {
	InteractionContextType,
	SlashCommandBuilder,
	type ApplicationCommandOptionBase,
	type LocalizationMap,
	type RESTPostAPIChatInputApplicationCommandsJSONBody
} from 'discord.js';
import type { MessageKey } from '#lib/i18n/dictionary.ts';
import { DEFAULT_LOCALE, LOCALES } from '#lib/i18n/locales.ts';
import { translate } from '#lib/i18n/translate.ts';
import { LOOP_MODES, MAX_VOLUME } from '#lib/types/player.ts';
import { DISCORD_LOCALES } from '../locale.ts';

export const COMMAND_NAMES = [
	'play',
	'skip',
	'stop',
	'queue',
	'pause',
	'resume',
	'previous',
	'seek',
	'volume',
	'loop',
	'shuffle',
	'move',
	'remove',
	'clear'
] as const;
export type CommandName = (typeof COMMAND_NAMES)[number];

/** Extra names for each command: the Spanish word and, where useful, a short form. */
export const COMMAND_ALIASES: Readonly<Record<CommandName, readonly string[]>> = {
	play: ['p', 'reproducir'],
	skip: ['s', 'saltar'],
	stop: ['detener'],
	queue: ['q', 'cola'],
	pause: ['pausar'],
	resume: ['reanudar'],
	previous: ['prev', 'anterior'],
	seek: ['ir-a'],
	volume: ['vol', 'volumen'],
	loop: ['repetir'],
	shuffle: ['mezclar'],
	move: ['mover'],
	remove: ['rm', 'quitar'],
	clear: ['vaciar']
};

/** Option names, as interactions report them. Always English, like command names. */
export const OPTIONS = {
	query: 'query',
	position: 'position',
	level: 'level',
	mode: 'mode',
	from: 'from',
	to: 'to'
} as const;

/** Lowest queue position users type: positions are 1-based, as `/queue` shows them. */
const FIRST_POSITION = 1;

type OptionSpec =
	| { readonly kind: 'string'; readonly name: string; readonly description: MessageKey }
	| {
			readonly kind: 'choice';
			readonly name: string;
			readonly description: MessageKey;
			readonly choices: readonly { readonly value: string; readonly name: MessageKey }[];
	  }
	| {
			readonly kind: 'integer';
			readonly name: string;
			readonly description: MessageKey;
			readonly min: number;
			readonly max?: number;
	  };

/** The options of each command, in order. All of them are required. */
const COMMAND_OPTIONS: Readonly<Record<CommandName, readonly OptionSpec[]>> = {
	play: [{ kind: 'string', name: OPTIONS.query, description: 'commands.play.query.description' }],
	skip: [],
	stop: [],
	queue: [],
	pause: [],
	resume: [],
	previous: [],
	seek: [
		{ kind: 'string', name: OPTIONS.position, description: 'commands.seek.position.description' }
	],
	volume: [
		{
			kind: 'integer',
			name: OPTIONS.level,
			description: 'commands.volume.level.description',
			min: 0,
			max: MAX_VOLUME
		}
	],
	loop: [
		{
			kind: 'choice',
			name: OPTIONS.mode,
			description: 'commands.loop.mode.description',
			choices: LOOP_MODES.map((mode) => ({ value: mode, name: `commands.loop.modes.${mode}` }))
		}
	],
	shuffle: [],
	move: [
		{
			kind: 'integer',
			name: OPTIONS.from,
			description: 'commands.move.from.description',
			min: FIRST_POSITION
		},
		{
			kind: 'integer',
			name: OPTIONS.to,
			description: 'commands.move.to.description',
			min: FIRST_POSITION
		}
	],
	remove: [
		{
			kind: 'integer',
			name: OPTIONS.position,
			description: 'commands.remove.position.description',
			min: FIRST_POSITION
		}
	],
	clear: []
};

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
			.setRequired(true);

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
