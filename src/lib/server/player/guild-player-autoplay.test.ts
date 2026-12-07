import { describe, expect, it, vi } from 'vitest';
import { createLogger } from '../logger.ts';
import type { AutoplaySource } from './autoplay.ts';
import { GuildPlayer } from './guild-player.ts';
import { fakeBackend, requester, track } from './test-helpers.ts';
import { AUTOPLAY_REQUESTER } from '#lib/types/player.ts';

const silentLogger = createLogger('error', () => undefined);

function setup(next: AutoplaySource['next'] = () => Promise.resolve([track('suggested')])) {
	let enabled = true;
	const suggest = vi.fn(next);
	const autoplay: AutoplaySource = {
		isEnabled: () => enabled,
		setEnabled: (_guildId, value) => {
			enabled = value;
		},
		next: suggest
	};
	const backend = fakeBackend();
	const player = new GuildPlayer({
		guildId: 'g',
		voiceChannelId: 'voice',
		backend,
		logger: silentLogger,
		autoplay
	});
	const finish = () => player.handleTrackEnd(backend.lastPlayId(), 'finished');
	return { player, suggest, finish };
}

describe('GuildPlayer autoplay', () => {
	it('keeps playing suggestions for the last track when the queue runs out', async () => {
		const { player, suggest, finish } = setup();
		await player.enqueue([track('a')], requester);

		await finish();

		expect(suggest).toHaveBeenCalledWith('g', track('a'));
		expect(player.snapshot()).toMatchObject({
			status: 'playing',
			current: { track: { title: 'suggested' }, requester: AUTOPLAY_REQUESTER }
		});
	});

	it('does not suggest anything while there are tracks left', async () => {
		const { player, suggest, finish } = setup();
		await player.enqueue([track('a'), track('b')], requester);

		await finish();

		expect(suggest).not.toHaveBeenCalled();
	});

	it('goes idle when autoplay is off, finds nothing or fails', async () => {
		for (const next of [() => Promise.resolve([]), () => Promise.reject(new Error('node down'))]) {
			const { player, finish } = setup(next);
			await player.enqueue([track('a')], requester);
			await finish();
			expect(player.snapshot()).toMatchObject({ status: 'idle', current: null });
		}

		const { player, finish } = setup();
		await player.setAutoplay(false);
		await player.enqueue([track('a')], requester);
		await finish();
		expect(player.snapshot()).toMatchObject({ status: 'idle', autoplay: false });
	});
});
