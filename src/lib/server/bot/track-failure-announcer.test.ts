import { describe, expect, it, vi } from 'vitest';
import { createLogger } from '../logger.ts';
import { PlayerRegistry } from '../player/player-registry.ts';
import { fakeBackend, requester, track } from '../player/test-helpers.ts';
import { TrackFailureAnnouncer, type AnnounceFailure } from './track-failure-announcer.ts';

const silentLogger = createLogger('error', () => undefined);

function setup() {
	const registry = new PlayerRegistry(silentLogger);
	const announce = vi.fn<AnnounceFailure>(() => Promise.resolve());
	const announcer = new TrackFailureAnnouncer(registry, announce, silentLogger);
	const player = () =>
		registry.create({ guildId: 'g', voiceChannelId: 'voice', backend: fakeBackend(['broken']) });
	return { registry, announce, announcer, player };
}

describe('TrackFailureAnnouncer', () => {
	it("announces a failed track in the channel of the guild's last command", async () => {
		const { announce, announcer, player } = setup();
		announcer.useChannel('g', 'text-1');
		announcer.useChannel('g', 'text-2');

		await player().enqueue([track('broken'), track('ok')], requester);

		expect(announce).toHaveBeenCalledExactlyOnceWith('g', 'text-2', 'broken');
	});

	it('stays quiet when no command was used in the guild', async () => {
		const { announce, player } = setup();

		await player().enqueue([track('broken')], requester);

		expect(announce).not.toHaveBeenCalled();
	});

	it('forgets the channel when the player is destroyed', async () => {
		const { registry, announce, announcer, player } = setup();
		announcer.useChannel('g', 'text-1');
		player();
		await registry.destroy('g');

		await player().enqueue([track('broken')], requester);

		expect(announce).not.toHaveBeenCalled();
	});

	it('survives a failing announcement', async () => {
		const { announce, announcer, player } = setup();
		announce.mockRejectedValue(new Error('missing permissions'));
		announcer.useChannel('g', 'text-1');

		await expect(player().enqueue([track('broken')], requester)).resolves.toBeDefined();
	});
});
