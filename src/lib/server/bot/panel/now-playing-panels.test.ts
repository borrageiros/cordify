import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLogger } from '../../logger.ts';
import { PlayerRegistry } from '../../player/player-registry.ts';
import { fakeBackend, requester, track } from '../../player/test-helpers.ts';
import {
	NowPlayingPanels,
	PANEL_EDIT_DELAY_MS,
	type PanelMessage,
	type RenderPanel
} from './now-playing-panels.ts';

const silentLogger = createLogger('error', () => undefined);

/** Renders the title of the current track, `idle`, or `ended`, so tests can read edits. */
const render: RenderPanel = (_guildId, snapshot) => ({
	content: snapshot === null ? 'ended' : (snapshot.current?.track.title ?? 'idle')
});

function message(id: string, fail = false) {
	const edit = vi.fn<PanelMessage['edit']>(() =>
		fail ? Promise.reject(new Error('unknown message')) : Promise.resolve()
	);
	return {
		id,
		edit,
		shown: () => edit.mock.calls.map(([options]) => options.content ?? 'stripped')
	};
}

function setup() {
	const registry = new PlayerRegistry(silentLogger);
	const panels = new NowPlayingPanels(registry, render, silentLogger);
	const player = registry.create({ guildId: 'g', voiceChannelId: 'voice', backend: fakeBackend() });
	return { registry, panels, player };
}

describe('NowPlayingPanels', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('renders the current state for a new panel', async () => {
		const { panels, player } = setup();
		await player.enqueue([track('a')], requester);
		expect(panels.content('g')).toEqual({ content: 'a' });
	});

	it('edits the panel once after a burst of changes, and not for changes it does not show', async () => {
		const { panels, player } = setup();
		const panel = message('m1');
		await panels.adopt('g', panel);
		expect(panel.shown()).toEqual(['idle']);

		await player.enqueue([track('a'), track('b')], requester);
		await player.skip();
		await vi.advanceTimersByTimeAsync(PANEL_EDIT_DELAY_MS);
		expect(panel.shown()).toEqual(['idle', 'b']);

		player.handlePositionUpdate(1, 5_000);
		await player.setVolume(player.snapshot().volume);
		await vi.advanceTimersByTimeAsync(PANEL_EDIT_DELAY_MS);
		expect(panel.shown()).toEqual(['idle', 'b']);
	});

	it('takes the buttons off the previous panel when another message becomes it', async () => {
		const { panels } = setup();
		const first = message('m1');
		const second = message('m2');
		await panels.adopt('g', first);
		await panels.adopt('g', second);

		expect(first.edit).toHaveBeenLastCalledWith({ components: [] });
		expect(panels.isPanel('g', 'm2')).toBe(true);
		expect(panels.isPanel('g', 'm1')).toBe(false);
	});

	it('says the player is gone and forgets the panel', async () => {
		const { registry, panels } = setup();
		const panel = message('m1');
		await panels.adopt('g', panel);

		await registry.destroy('g');
		await vi.runAllTimersAsync();

		expect(panel.shown().at(-1)).toBe('ended');
		expect(panels.isPanel('g', 'm1')).toBe(false);
	});

	it('forgets a panel it cannot edit', async () => {
		const { panels } = setup();
		await panels.adopt('g', message('m1', true));
		expect(panels.isPanel('g', 'm1')).toBe(false);
	});
});
