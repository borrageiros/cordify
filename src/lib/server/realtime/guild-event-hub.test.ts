import { describe, expect, it } from 'vitest';
import { createLogger } from '../logger.ts';
import { PlayerRegistry } from '../player/player-registry.ts';
import { fakeBackend, requester, track } from '../player/test-helpers.ts';
import { GuildEventHub } from './guild-event-hub.ts';
import type { GuildEvent } from '#lib/types/realtime.ts';

const silentLogger = createLogger('error', () => undefined);

function setup(): { registry: PlayerRegistry; hub: GuildEventHub } {
	const registry = new PlayerRegistry(silentLogger);
	const channelName = (_guildId: string, channelId: string) =>
		channelId === 'voice' ? 'General' : null;
	return { registry, hub: new GuildEventHub(registry, silentLogger, channelName) };
}

function createPlayer(registry: PlayerRegistry, guildId = 'g') {
	return registry.create({ guildId, voiceChannelId: 'voice', backend: fakeBackend() });
}

function record(hub: GuildEventHub, guildId = 'g'): { events: GuildEvent[]; stop: () => void } {
	const events: GuildEvent[] = [];
	const stop = hub.subscribe(guildId, (event) => events.push(event));
	return { events, stop };
}

describe('GuildEventHub', () => {
	it('sends an empty state right away when the guild has no player', () => {
		const { hub } = setup();

		const { events } = record(hub);

		expect(events).toEqual([{ type: 'state', snapshot: null, voiceChannelName: null }]);
	});

	it('sends the current state right away when the guild has a player', () => {
		const { registry, hub } = setup();
		createPlayer(registry);

		const { events } = record(hub);

		expect(events).toHaveLength(1);
		expect(events[0]).toMatchObject({ type: 'state', snapshot: { guildId: 'g' } });
	});

	it("names the bot's voice channel, or sends null when it is not known", () => {
		const { registry, hub } = setup();
		createPlayer(registry);
		registry.create({ guildId: 'other', voiceChannelId: 'unknown', backend: fakeBackend() });

		expect(record(hub).events[0]).toMatchObject({ voiceChannelName: 'General' });
		expect(record(hub, 'other').events[0]).toMatchObject({ voiceChannelName: null });
	});

	it('follows players created after subscribing', async () => {
		const { registry, hub } = setup();
		const { events } = record(hub);

		const player = createPlayer(registry);
		await player.enqueue([track('a')], requester);

		const last = events.at(-1);
		expect(last?.type === 'state' ? last.snapshot?.current?.track.title : undefined).toBe('a');
	});

	it('reports failed tracks by title', async () => {
		const { registry, hub } = setup();
		const backend = fakeBackend(['broken']);
		const { events } = record(hub);

		const player = registry.create({ guildId: 'g', voiceChannelId: 'voice', backend });
		await player.enqueue([track('broken'), track('b')], requester);

		expect(events).toContainEqual({ type: 'trackFailed', title: 'broken' });
	});

	it('reports who added songs, with the first title and how many', async () => {
		const { registry, hub } = setup();
		const { events } = record(hub);

		const player = createPlayer(registry);
		await player.enqueue([track('a'), track('b')], requester, 'next');

		expect(events).toContainEqual({
			type: 'tracksAdded',
			requester,
			title: 'a',
			count: 2,
			position: 'next'
		});
	});

	it('sends an empty state when the player is destroyed', async () => {
		const { registry, hub } = setup();
		createPlayer(registry);
		const { events } = record(hub);

		await registry.destroy('g');

		expect(events.at(-1)).toEqual({ type: 'state', snapshot: null, voiceChannelName: null });
	});

	it('only sends events of the subscribed guild', async () => {
		const { registry, hub } = setup();
		const { events } = record(hub, 'other');

		await createPlayer(registry).enqueue([track('a')], requester);

		expect(events).toEqual([{ type: 'state', snapshot: null, voiceChannelName: null }]);
	});

	it('stops sending after unsubscribing', async () => {
		const { registry, hub } = setup();
		const player = createPlayer(registry);
		const { events, stop } = record(hub);

		stop();
		await player.enqueue([track('a')], requester);

		expect(events).toHaveLength(1);
	});

	it('keeps notifying other listeners when one throws', async () => {
		const { registry, hub } = setup();
		const player = createPlayer(registry);
		hub.subscribe('g', (event) => {
			if (event.type === 'state' && (event.snapshot?.current ?? null) !== null) {
				throw new Error('boom');
			}
		});
		const { events } = record(hub);

		await player.enqueue([track('a')], requester);

		expect(events.length).toBeGreaterThan(1);
	});
});
