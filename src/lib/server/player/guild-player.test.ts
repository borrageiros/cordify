import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLogger } from '../logger.ts';
import { GuildPlayer, RESTART_THRESHOLD_MS, type PlayerEvent } from './guild-player.ts';
import { DEFAULT_VOLUME } from './playback.ts';
import { fakeBackend, requester, track, type FakeBackend } from './test-helpers.ts';
import { NORMAL_EFFECTS, PRESET_EFFECTS } from '#lib/types/effects.ts';
import { FLAT_EQUALIZER, PRESET_LEVELS } from '#lib/types/equalizer.ts';

const silentLogger = createLogger('error', () => undefined);

function createPlayer(backend: FakeBackend = fakeBackend()): {
	player: GuildPlayer;
	backend: FakeBackend;
	events: PlayerEvent[];
} {
	let nextId = 0;
	const player = new GuildPlayer({
		guildId: 'guild-1',
		voiceChannelId: 'voice-1',
		backend,
		logger: silentLogger,
		random: () => 0,
		createEntryId: () => `entry-${String(++nextId)}`
	});
	const events: PlayerEvent[] = [];
	player.subscribe((event) => events.push(event));
	return { player, backend, events };
}

const currentTitle = (player: GuildPlayer): string | undefined =>
	player.snapshot().current?.track.title;

const upcomingTitles = (player: GuildPlayer): string[] =>
	player.snapshot().upcoming.map((entry) => entry.track.title);

describe('GuildPlayer', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	describe('enqueue', () => {
		it('starts playing the first track when idle', async () => {
			const { player, backend } = createPlayer();
			await player.enqueue([track('a'), track('b')], requester);

			expect(backend.play).toHaveBeenCalledOnce();
			expect(player.snapshot()).toMatchObject({ status: 'playing' });
			expect(currentTitle(player)).toBe('a');
			expect(upcomingTitles(player)).toEqual(['b']);
		});

		it('only queues when something is already playing', async () => {
			const { player, backend } = createPlayer();
			await player.enqueue([track('a')], requester);
			await player.enqueue([track('b')], requester);

			expect(backend.play).toHaveBeenCalledOnce();
			expect(upcomingTitles(player)).toEqual(['b']);
		});

		it('gives every entry its own id and the requester', async () => {
			const { player } = createPlayer();
			const entries = await player.enqueue([track('a'), track('a')], requester);

			expect(entries.map((entry) => entry.entryId)).toEqual(['entry-1', 'entry-2']);
			expect(entries[0]?.requester).toEqual(requester);
		});
	});

	describe('track end', () => {
		it('plays the next track when the current one finishes', async () => {
			const { player, backend } = createPlayer();
			await player.enqueue([track('a'), track('b')], requester);

			await player.handleTrackEnd(backend.lastPlayId(), 'finished');

			expect(currentTitle(player)).toBe('b');
		});

		it('goes idle after the last track and stays usable', async () => {
			const { player, backend } = createPlayer();
			await player.enqueue([track('a')], requester);

			await player.handleTrackEnd(backend.lastPlayId(), 'finished');

			expect(player.snapshot()).toMatchObject({ status: 'idle', current: null, hasPrevious: true });
			await player.enqueue([track('b')], requester);
			expect(currentTitle(player)).toBe('b');
		});

		it('ignores end events from an earlier playback', async () => {
			const { player, backend } = createPlayer();
			await player.enqueue([track('a'), track('b'), track('c')], requester);
			const stalePlayId = backend.lastPlayId();
			await player.skip();

			await player.handleTrackEnd(stalePlayId, 'finished');

			expect(currentTitle(player)).toBe('b');
		});

		it('plays tracks added with position now right away, keeping the rest of the queue', async () => {
			const { player } = createPlayer();
			await player.enqueue([track('a'), track('b')], requester);

			await player.enqueue([track('now')], requester, 'now');

			expect(currentTitle(player)).toBe('now');
			expect(player.snapshot().upcoming.map((e) => e.track.title)).toEqual(['b']);
			expect(player.snapshot().hasPrevious).toBe(true);
		});

		it('starts playing when tracks are added next to an idle player', async () => {
			const { player } = createPlayer();

			await player.enqueue([track('a'), track('b')], requester, 'next');

			expect(currentTitle(player)).toBe('a');
		});

		it('announces each track that starts', async () => {
			const { player, backend, events } = createPlayer();
			await player.enqueue([track('a'), track('b')], requester);
			await player.handleTrackEnd(backend.lastPlayId(), 'finished');

			const started = events.flatMap((event) =>
				event.kind === 'trackStarted' ? [event.entry.track.title] : []
			);
			expect(started).toEqual(['a', 'b']);
		});

		it('reports a failed track and moves on', async () => {
			const { player, backend, events } = createPlayer();
			await player.enqueue([track('a'), track('b')], requester);

			await player.handleTrackEnd(backend.lastPlayId(), 'failed', new Error('decode'));

			expect(currentTitle(player)).toBe('b');
			expect(events.some((event) => event.kind === 'trackFailed')).toBe(true);
		});

		it('replays the track with track loop', async () => {
			const { player, backend } = createPlayer();
			await player.enqueue([track('a'), track('b')], requester);
			await player.setLoop('track');

			await player.handleTrackEnd(backend.lastPlayId(), 'finished');

			expect(currentTitle(player)).toBe('a');
			expect(backend.play).toHaveBeenCalledTimes(2);
		});
	});

	describe('tracks that fail to start', () => {
		it('skips them and plays the next one that works', async () => {
			const { player, events } = createPlayer(fakeBackend(['bad']));
			await player.enqueue([track('bad'), track('good')], requester);

			expect(currentTitle(player)).toBe('good');
			expect(events.filter((event) => event.kind === 'trackFailed')).toHaveLength(1);
		});

		it('goes idle instead of looping forever when every track fails', async () => {
			const { player, backend } = createPlayer(fakeBackend(['a', 'b']));
			await player.setLoop('queue');
			await player.enqueue([track('a'), track('b')], requester);

			expect(backend.play).toHaveBeenCalledTimes(2);
			expect(player.snapshot()).toMatchObject({ status: 'idle', current: null, upcoming: [] });
		});
	});

	describe('controls', () => {
		it('skip fails when nothing is playing', async () => {
			const { player } = createPlayer();
			await expect(player.skip()).rejects.toMatchObject({ code: 'NOTHING_PLAYING' });
		});

		it('pauses and resumes, freezing the position while paused', async () => {
			const { player, backend } = createPlayer();
			await player.enqueue([track('a')], requester);
			vi.advanceTimersByTime(2_000);

			await player.pause();
			vi.advanceTimersByTime(5_000);
			expect(player.snapshot()).toMatchObject({ status: 'paused', positionMs: 2_000 });

			await player.resume();
			vi.advanceTimersByTime(1_000);
			expect(player.snapshot()).toMatchObject({ status: 'playing', positionMs: 3_000 });
			expect(backend.setPaused.mock.calls).toEqual([[true], [false]]);
		});

		it('previous restarts the track once past the threshold', async () => {
			const { player, backend } = createPlayer();
			await player.enqueue([track('a'), track('b')], requester);
			await player.handleTrackEnd(backend.lastPlayId(), 'finished');
			vi.advanceTimersByTime(RESTART_THRESHOLD_MS + 1);

			await player.previous();

			expect(currentTitle(player)).toBe('b');
			expect(backend.seek).toHaveBeenCalledWith(0);
		});

		it('previous goes back to the last track near the start', async () => {
			const { player, backend } = createPlayer();
			await player.enqueue([track('a'), track('b')], requester);
			await player.handleTrackEnd(backend.lastPlayId(), 'finished');

			await player.previous();

			expect(currentTitle(player)).toBe('a');
			expect(upcomingTitles(player)).toEqual(['b']);
		});

		it('seek clamps to the track duration and refuses streams', async () => {
			const { player, backend } = createPlayer();
			await player.enqueue([track('a', { durationMs: 10_000 })], requester);
			await player.seek(99_000);
			expect(backend.seek).toHaveBeenCalledWith(10_000);

			const live = createPlayer();
			await live.player.enqueue([track('radio', { isStream: true })], requester);
			await expect(live.player.seek(1_000)).rejects.toMatchObject({ code: 'NOT_SEEKABLE' });
		});

		it('starts at the default volume and sends the current volume with every play', async () => {
			const { player, backend } = createPlayer();
			expect(player.snapshot().volume).toBe(DEFAULT_VOLUME);

			await player.enqueue([track('a'), track('b')], requester);
			expect(backend.play).toHaveBeenLastCalledWith(
				expect.anything(),
				expect.any(Number),
				DEFAULT_VOLUME
			);

			await player.setVolume(80);
			await player.skip();
			expect(backend.play).toHaveBeenLastCalledWith(expect.anything(), expect.any(Number), 80);
		});

		it('starts flat, and applies and shows a new equalizer', async () => {
			const { player, backend } = createPlayer();
			expect(player.snapshot().equalizer).toEqual(FLAT_EQUALIZER);

			await player.setEqualizer(PRESET_LEVELS.rock);
			expect(backend.setEqualizer).toHaveBeenCalledWith(PRESET_LEVELS.rock);
			expect(player.snapshot().equalizer).toEqual(PRESET_LEVELS.rock);
		});

		it('keeps the previous equalizer when the backend refuses a new one', async () => {
			const { player, backend } = createPlayer();
			await player.setEqualizer(PRESET_LEVELS.pop);
			backend.setEqualizer.mockRejectedValueOnce(new Error('filter disabled'));

			await expect(player.setEqualizer(PRESET_LEVELS.bass)).rejects.toThrow('filter disabled');
			expect(player.snapshot().equalizer).toEqual(PRESET_LEVELS.pop);
		});

		it('starts normal, and applies and shows new effects', async () => {
			const { player, backend } = createPlayer();
			expect(player.snapshot().effects).toEqual(NORMAL_EFFECTS);

			await player.setEffects(PRESET_EFFECTS.nightcore);
			expect(backend.setEffects).toHaveBeenCalledWith(PRESET_EFFECTS.nightcore);
			expect(player.snapshot().effects).toEqual(PRESET_EFFECTS.nightcore);
		});

		it('keeps the previous effects when the backend refuses new ones', async () => {
			const { player, backend } = createPlayer();
			await player.setEffects(PRESET_EFFECTS.vaporwave);
			backend.setEffects.mockRejectedValueOnce(new Error('filter disabled'));

			await expect(player.setEffects(PRESET_EFFECTS.nightcore)).rejects.toThrow('filter disabled');
			expect(player.snapshot().effects).toEqual(PRESET_EFFECTS.vaporwave);
		});

		it('advances the position at the speed of the effects', async () => {
			const { player } = createPlayer();
			await player.enqueue([track('a')], requester);
			await player.setEffects(PRESET_EFFECTS.nightcore);
			vi.advanceTimersByTime(10_000);
			expect(player.snapshot().positionMs).toBe(13_000);
		});

		it('shows the sleep timer, and refuses the end of the track when nothing plays', async () => {
			const { player } = createPlayer();
			await expect(player.setSleepTimer('endOfTrack')).rejects.toMatchObject({
				code: 'NOTHING_PLAYING'
			});
			await player.setSleepTimer('min30');
			expect(player.snapshot().sleep).toMatchObject({ kind: 'timer' });
			await player.setSleepTimer('off');
			expect(player.snapshot().sleep).toBeNull();
		});

		it('asks to leave instead of playing on when the sleep timer waits for the track end', async () => {
			const backend = fakeBackend();
			const onSleep = vi.fn();
			const player = new GuildPlayer({
				guildId: 'guild-1',
				voiceChannelId: 'voice-1',
				backend,
				logger: silentLogger,
				onSleep
			});
			await player.enqueue([track('a'), track('b')], requester);
			await player.setSleepTimer('endOfTrack');

			await player.handleTrackEnd(backend.lastPlayId(), 'finished');
			expect(onSleep).toHaveBeenCalledOnce();
			expect(backend.play).toHaveBeenCalledTimes(1);
		});

		it('clamps the volume to 0..100', async () => {
			const { player, backend } = createPlayer();
			await player.setVolume(150);
			expect(backend.setVolume).toHaveBeenCalledWith(100);
			expect(player.snapshot().volume).toBe(100);
		});

		it('jumps to an upcoming entry, keeping the ones before it queued', async () => {
			const { player, backend } = createPlayer();
			const [, , c] = await player.enqueue([track('a'), track('b'), track('c')], requester);

			await player.jumpTo(c?.entryId ?? '');

			expect(currentTitle(player)).toBe('c');
			expect(upcomingTitles(player)).toEqual(['b']);
			expect(backend.play).toHaveBeenCalledTimes(2);
			await expect(player.jumpTo('missing')).rejects.toMatchObject({
				code: 'QUEUE_ENTRY_NOT_FOUND'
			});
		});

		it('stop empties the queue and stops the backend', async () => {
			const { player, backend } = createPlayer();
			await player.enqueue([track('a'), track('b')], requester);

			await player.stop();

			expect(backend.stop).toHaveBeenCalledOnce();
			expect(player.snapshot()).toMatchObject({ status: 'idle', current: null, upcoming: [] });
		});
	});

	describe('concurrency and events', () => {
		it('runs operations sent at the same time one after another', async () => {
			const { player } = createPlayer();
			await Promise.all([
				player.enqueue([track('a')], requester),
				player.enqueue([track('b')], requester),
				player.skip()
			]);

			expect(currentTitle(player)).toBe('b');
		});

		it('publishes a snapshot after every operation, even a failed one', async () => {
			const { player, events } = createPlayer();
			await player.skip().catch(() => undefined);
			await player.setLoop('queue');

			const states = events.filter((event) => event.kind === 'stateChanged');
			expect(states).toHaveLength(2);
			expect(states[1]).toMatchObject({ snapshot: { loop: 'queue' } });
		});

		it('keeps working when a listener throws', async () => {
			const { player } = createPlayer();
			player.subscribe(() => {
				throw new Error('listener bug');
			});
			await expect(player.setLoop('track')).resolves.toBeUndefined();
		});
	});

	describe('destroy', () => {
		it('releases the backend, notifies listeners and rejects later operations', async () => {
			const { player, backend, events } = createPlayer();
			await player.destroy();

			expect(backend.destroy).toHaveBeenCalledOnce();
			expect(events.at(-1)).toEqual({ kind: 'destroyed', guildId: 'guild-1' });
			await expect(player.skip()).rejects.toMatchObject({ code: 'PLAYER_UNAVAILABLE' });
		});

		it('ignores track end events after being destroyed', async () => {
			const { player, backend } = createPlayer();
			await player.enqueue([track('a')], requester);
			await player.destroy();

			await expect(
				player.handleTrackEnd(backend.lastPlayId(), 'finished')
			).resolves.toBeUndefined();
		});
	});
});
