/** Factories and fakes for player tests. Only imported by tests. */
import { vi } from 'vitest';
import type { AudioBackend } from './audio-backend.ts';
import type { AudioProvider } from './audio-provider.ts';
import { NORMAL_EFFECTS } from '#lib/types/effects.ts';
import { FLAT_EQUALIZER } from '#lib/types/equalizer.ts';
import type { PlayerSnapshot, QueueEntry, Requester, Track } from '#lib/types/player.ts';

export const requester: Requester = { id: 'user-1', displayName: 'User' };

export function track(title: string, overrides: Partial<Track> = {}): Track {
	return {
		encoded: `encoded-${title}`,
		identifier: `id-${title}`,
		title,
		author: 'Author',
		durationMs: 180_000,
		isStream: false,
		uri: null,
		artworkUrl: null,
		sourceName: 'youtube',
		...overrides
	};
}

export function entry(title: string, overrides: Partial<Track> = {}): QueueEntry {
	return { entryId: `id-${title}`, track: track(title, overrides), requester };
}

export interface FakeBackend extends AudioBackend {
	readonly play: ReturnType<typeof vi.fn<AudioBackend['play']>>;
	readonly stop: ReturnType<typeof vi.fn<AudioBackend['stop']>>;
	readonly setPaused: ReturnType<typeof vi.fn<AudioBackend['setPaused']>>;
	readonly seek: ReturnType<typeof vi.fn<AudioBackend['seek']>>;
	readonly setVolume: ReturnType<typeof vi.fn<AudioBackend['setVolume']>>;
	readonly setEqualizer: ReturnType<typeof vi.fn<AudioBackend['setEqualizer']>>;
	readonly setEffects: ReturnType<typeof vi.fn<AudioBackend['setEffects']>>;
	readonly destroy: ReturnType<typeof vi.fn<AudioBackend['destroy']>>;
	/** Id passed to the last `play` call. */
	lastPlayId(): number;
}

/** A backend that records calls and succeeds, unless `failingTitles` includes the track. */
export function fakeBackend(failingTitles: readonly string[] = []): FakeBackend {
	const play = vi.fn<AudioBackend['play']>((played) =>
		failingTitles.includes(played.title)
			? Promise.reject(new Error(`cannot play ${played.title}`))
			: Promise.resolve()
	);
	return {
		play,
		stop: vi.fn<AudioBackend['stop']>(() => Promise.resolve()),
		setPaused: vi.fn<AudioBackend['setPaused']>(() => Promise.resolve()),
		seek: vi.fn<AudioBackend['seek']>(() => Promise.resolve()),
		setVolume: vi.fn<AudioBackend['setVolume']>(() => Promise.resolve()),
		setEqualizer: vi.fn<AudioBackend['setEqualizer']>(() => Promise.resolve()),
		setEffects: vi.fn<AudioBackend['setEffects']>(() => Promise.resolve()),
		destroy: vi.fn<AudioBackend['destroy']>(() => Promise.resolve()),
		lastPlayId: () => play.mock.lastCall?.[1] ?? 0
	};
}

/** A provider that joins with a fake backend and finds nothing, unless overridden. */
export function fakeProvider(overrides: Partial<AudioProvider> = {}): AudioProvider {
	return {
		connect: () => Promise.resolve(fakeBackend()),
		search: () => Promise.resolve({ tracks: [], playlistName: null }),
		related: () => Promise.resolve([]),
		...overrides
	};
}

/** A player snapshot with `current` and `upcoming` built from titles. */
export function snapshot(
	current: string | null,
	upcoming: readonly string[] = [],
	overrides: Partial<PlayerSnapshot> = {}
): PlayerSnapshot {
	return {
		guildId: 'g',
		voiceChannelId: 'voice',
		status: current === null ? 'idle' : 'playing',
		current: current === null ? null : entry(current),
		positionMs: 0,
		positionUpdatedAt: 0,
		upcoming: upcoming.map((title) => entry(title)),
		hasPrevious: false,
		loop: 'off',
		volume: 100,
		equalizer: FLAT_EQUALIZER,
		effects: NORMAL_EFFECTS,
		sleep: null,
		autoplay: false,
		...overrides
	};
}
