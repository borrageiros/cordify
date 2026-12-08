import { describe, expect, it } from 'vitest';
import { createLogger } from '../logger.ts';
import { PlayerRegistry } from './player-registry.ts';
import { fakeBackend } from './test-helpers.ts';

const silentLogger = createLogger('error', () => undefined);

const options = (guildId: string) => ({ guildId, voiceChannelId: 'voice', backend: fakeBackend() });

describe('PlayerRegistry', () => {
	it('keeps one player per guild', () => {
		const registry = new PlayerRegistry(silentLogger);
		const player = registry.create(options('a'));

		expect(registry.get('a')).toBe(player);
		expect(() => registry.create(options('a'))).toThrow();
	});

	it('lists every player there is', async () => {
		const registry = new PlayerRegistry(silentLogger);
		const a = registry.create(options('a'));
		const b = registry.create(options('b'));
		await registry.destroy('a');

		expect(registry.all()).toEqual([b]);
		expect(registry.all()).not.toContain(a);
	});

	it('destroys a player and forgets it, so a new one starts empty', async () => {
		const registry = new PlayerRegistry(silentLogger);
		const first = options('a');
		registry.create(first);

		await registry.destroy('a');

		expect(first.backend.destroy).toHaveBeenCalledOnce();
		expect(registry.get('a')).toBeUndefined();
		expect(registry.create(options('a')).snapshot().upcoming).toEqual([]);
	});

	it('announces created players until the listener stops', () => {
		const registry = new PlayerRegistry(silentLogger);
		const created: string[] = [];
		const stop = registry.onCreate((player) => created.push(player.guildId));

		registry.create(options('a'));
		stop();
		registry.create(options('b'));

		expect(created).toEqual(['a']);
	});

	it('destroys every player', async () => {
		const registry = new PlayerRegistry(silentLogger);
		registry.create(options('a'));
		registry.create(options('b'));

		await registry.destroyAll();

		expect(registry.get('a')).toBeUndefined();
		expect(registry.get('b')).toBeUndefined();
	});
});
