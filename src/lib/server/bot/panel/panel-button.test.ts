import { describe, expect, it } from 'vitest';
import { createLogger } from '../../logger.ts';
import { PlayerRegistry } from '../../player/player-registry.ts';
import { fakeBackend, requester, track } from '../../player/test-helpers.ts';
import { runPanelControl } from './panel-button.ts';

const silentLogger = createLogger('error', () => undefined);

async function playing() {
	const registry = new PlayerRegistry(silentLogger);
	const player = registry.create({ guildId: 'g', voiceChannelId: 'voice', backend: fakeBackend() });
	await player.enqueue([track('a'), track('b')], requester);
	return player;
}

describe('runPanelControl', () => {
	it('toggles between pause and resume', async () => {
		const player = await playing();
		await runPanelControl(player, 'toggle');
		expect(player.snapshot().status).toBe('paused');
		await runPanelControl(player, 'toggle');
		expect(player.snapshot().status).toBe('playing');
	});

	it('cycles the loop mode like the web button', async () => {
		const player = await playing();
		await runPanelControl(player, 'loop');
		expect(player.snapshot().loop).toBe('queue');
		await runPanelControl(player, 'loop');
		expect(player.snapshot().loop).toBe('track');
	});

	it('skips, goes back and stops', async () => {
		const player = await playing();
		await runPanelControl(player, 'skip');
		expect(player.snapshot().current?.track.title).toBe('b');
		await runPanelControl(player, 'previous');
		expect(player.snapshot().current?.track.title).toBe('a');
		await runPanelControl(player, 'stop');
		expect(player.snapshot()).toMatchObject({ current: null, upcoming: [] });
	});
});
