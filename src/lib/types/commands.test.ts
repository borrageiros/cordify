import { describe, expect, it } from 'vitest';
import { COMMAND_GROUPS, COMMAND_NAMES, commandUsage } from './commands.ts';

describe('COMMAND_GROUPS', () => {
	it('lists every command exactly once', () => {
		const grouped = COMMAND_GROUPS.flatMap(({ commands }) => commands);
		expect([...grouped].sort()).toEqual([...COMMAND_NAMES].sort());
	});
});

describe('commandUsage', () => {
	it('shows each option as a placeholder, in order', () => {
		expect(commandUsage('move')).toBe('/move <from> <to>');
		expect(commandUsage('play')).toBe('/play <query>');
	});

	it('puts optional options in brackets', () => {
		expect(commandUsage('radio')).toBe('/radio <kind> [query]');
	});

	it('is the bare command when it takes no options', () => {
		expect(commandUsage('skip')).toBe('/skip');
	});
});
