import { describe, expect, it } from 'vitest';
import {
	commandsJson,
	ENTRY_POINT_COMMAND_NAME,
	entryPointCommandJson,
	resolveCommand
} from './definitions.ts';
import { ApplicationCommandType, EntryPointCommandHandlerType } from 'discord.js';
import { COMMAND_ALIASES, COMMAND_NAMES } from '#lib/types/commands.ts';

/** Discord's rule for command and option names. */
const NAME_PATTERN = /^[-_\p{L}\p{N}]{1,32}$/u;

const isText = (value: string | null | undefined): value is string => typeof value === 'string';

describe('command definitions', () => {
	it('register every command and alias once, with names Discord accepts', () => {
		const names = commandsJson().map((command) => command.name);
		expect(new Set(names).size).toBe(names.length);
		for (const name of names) {
			expect(name, name).toMatch(NAME_PATTERN);
			expect(name, name).toBe(name.toLowerCase());
		}
	});

	it('resolve aliases to the command they run', () => {
		for (const command of COMMAND_NAMES) {
			expect(resolveCommand(command)).toBe(command);
			for (const alias of COMMAND_ALIASES[command]) expect(resolveCommand(alias)).toBe(command);
		}
		expect(resolveCommand('unknown')).toBeUndefined();
	});

	it('give aliases the same options as their command', () => {
		const byName = new Map(commandsJson().map((command) => [command.name, command]));
		for (const command of COMMAND_NAMES) {
			for (const alias of COMMAND_ALIASES[command]) {
				expect(byName.get(alias)?.options).toEqual(byName.get(command)?.options);
			}
		}
	});

	it('require every option but the optional ones, which come last', () => {
		const radio = commandsJson().find((command) => command.name === 'radio');
		expect(radio?.options?.map((option) => [option.name, option.required])).toEqual([
			['kind', true],
			['query', false]
		]);
	});

	it('use descriptions of 1 to 100 characters in every locale', () => {
		for (const command of commandsJson()) {
			for (const item of [command, ...(command.options ?? [])]) {
				const texts = [item.description, ...Object.values(item.description_localizations ?? {})];
				for (const text of texts.filter(isText)) {
					expect(text.length, text).toBeGreaterThan(0);
					expect(text.length, text).toBeLessThanOrEqual(100);
				}
			}
		}
	});

	it('are guild-only', () => {
		for (const command of commandsJson()) expect(command.contexts).toEqual([0]);
	});

	it('define an Entry Point command that Discord handles, apart from the slash commands', () => {
		const entryPoint = entryPointCommandJson();
		expect(entryPoint.type).toBe(ApplicationCommandType.PrimaryEntryPoint);
		expect(entryPoint.handler).toBe(EntryPointCommandHandlerType.DiscordLaunchActivity);
		expect(entryPoint.name).toMatch(NAME_PATTERN);
		expect(isText(entryPoint.description)).toBe(true);
		expect(commandsJson().map((command) => command.name)).not.toContain(ENTRY_POINT_COMMAND_NAME);
	});
});
