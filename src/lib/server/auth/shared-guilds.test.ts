import { describe, expect, it } from 'vitest';
import { sharedGuilds } from './shared-guilds.ts';

describe('sharedGuilds', () => {
	it('keeps the bot guilds the user is in, sorted by name', () => {
		const bot = [
			{ id: '1', name: 'Zeta', iconUrl: null },
			{ id: '2', name: 'Alpha', iconUrl: null },
			{ id: '3', name: 'Other', iconUrl: null }
		];
		expect(sharedGuilds(new Set(['1', '2']), bot).map((g) => g.name)).toEqual(['Alpha', 'Zeta']);
	});
});
