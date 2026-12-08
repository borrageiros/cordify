/**
 * The slash commands as data: names, aliases and options. Shared by the bot, which registers
 * them with Discord (`bot/commands/definitions.ts`), and the web, which lists them in its help
 * panel. Descriptions are i18n keys (`commands.<name>...`), never text.
 */
import type { MessageKey } from '#lib/i18n/dictionary.ts';
import { EFFECT_PRESETS } from './effects.ts';
import { EQUALIZER_PRESETS } from './equalizer.ts';
import { LOOP_MODES, MAX_VOLUME } from './player.ts';
import { RADIO_KINDS } from './radio.ts';
import { SLEEP_CHOICES } from './sleep-timer.ts';

export const COMMAND_NAMES = [
	'play',
	'radio',
	'skip',
	'stop',
	'leave',
	'queue',
	'lyrics',
	'pause',
	'resume',
	'previous',
	'seek',
	'volume',
	'eq',
	'effect',
	'sleep',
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
	radio: ['emisora'],
	skip: ['s', 'saltar'],
	stop: ['detener'],
	leave: ['dc', 'salir'],
	queue: ['q', 'cola'],
	lyrics: ['letra'],
	pause: ['pausar'],
	resume: ['reanudar'],
	previous: ['prev', 'anterior'],
	seek: ['ir-a'],
	volume: ['vol', 'volumen'],
	eq: ['ecualizador'],
	effect: ['fx', 'efecto'],
	sleep: ['dormir'],
	loop: ['repetir'],
	shuffle: ['mezclar'],
	move: ['mover'],
	remove: ['rm', 'quitar'],
	clear: ['vaciar']
};

/** Option names, as interactions report them. Always English, like command names. */
export const OPTIONS = {
	query: 'query',
	kind: 'kind',
	position: 'position',
	level: 'level',
	mode: 'mode',
	preset: 'preset',
	when: 'when',
	from: 'from',
	to: 'to'
} as const;

/** Lowest queue position users type: positions are 1-based, as `/queue` shows them. */
export const FIRST_POSITION = 1;

export type OptionSpec =
	| {
			readonly kind: 'string';
			readonly name: string;
			readonly description: MessageKey;
			/** May be left out. Discord lists optional options after the required ones. */
			readonly optional?: true;
	  }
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

/** The options of each command, in order. They are required unless marked `optional`. */
export const COMMAND_OPTIONS: Readonly<Record<CommandName, readonly OptionSpec[]>> = {
	play: [{ kind: 'string', name: OPTIONS.query, description: 'commands.play.query.description' }],
	radio: [
		{
			kind: 'choice',
			name: OPTIONS.kind,
			description: 'commands.radio.kind.description',
			choices: RADIO_KINDS.map((kind) => ({ value: kind, name: `radio.kinds.${kind}` }))
		},
		{
			kind: 'string',
			name: OPTIONS.query,
			description: 'commands.radio.query.description',
			optional: true
		}
	],
	skip: [],
	stop: [],
	leave: [],
	queue: [],
	lyrics: [],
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
	eq: [
		{
			kind: 'choice',
			name: OPTIONS.preset,
			description: 'commands.eq.preset.description',
			choices: EQUALIZER_PRESETS.map((preset) => ({
				value: preset,
				name: `equalizer.presets.${preset}`
			}))
		}
	],
	effect: [
		{
			kind: 'choice',
			name: OPTIONS.preset,
			description: 'commands.effect.preset.description',
			choices: EFFECT_PRESETS.map((preset) => ({
				value: preset,
				name: `effects.presets.${preset}`
			}))
		}
	],
	sleep: [
		{
			kind: 'choice',
			name: OPTIONS.when,
			description: 'commands.sleep.when.description',
			choices: SLEEP_CHOICES.map((choice) => ({ value: choice, name: `sleep.choices.${choice}` }))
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

/** The commands by what they do, in the order the web's help panel shows them. */
export const COMMAND_GROUPS = [
	{ group: 'playback', commands: ['play', 'radio', 'pause', 'resume', 'stop', 'leave', 'sleep'] },
	{ group: 'navigation', commands: ['skip', 'previous', 'seek'] },
	{ group: 'queue', commands: ['queue', 'lyrics', 'move', 'remove', 'clear', 'shuffle', 'loop'] },
	{ group: 'sound', commands: ['volume', 'eq', 'effect'] }
] as const satisfies readonly { group: string; commands: readonly CommandName[] }[];

/**
 * How a command is typed, with its options as placeholders: `/move <from> <to>`, and optional
 * ones in brackets: `/radio <kind> [query]`.
 */
export function commandUsage(command: CommandName): string {
	const placeholder = (spec: OptionSpec): string =>
		spec.kind === 'string' && spec.optional === true ? `[${spec.name}]` : `<${spec.name}>`;
	return [`/${command}`, ...COMMAND_OPTIONS[command].map(placeholder)].join(' ');
}
