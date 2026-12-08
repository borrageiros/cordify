import { describe, expect, it } from 'vitest';
import { mediaMetadataOf, positionStateOf, seekPositionMs } from './media-session.ts';
import { track as baseTrack } from '#lib/server/player/test-helpers.ts';
import type { Track } from '#lib/types/player.ts';

const ARTWORK = 'https://img.example/a.jpg';

function track(overrides: Partial<Track> = {}): Track {
	return baseTrack('Song', { durationMs: 200_000, artworkUrl: ARTWORK, ...overrides });
}

describe('mediaMetadataOf', () => {
	it('shows the title, artist and artwork', () => {
		expect(mediaMetadataOf(track())).toEqual({
			title: 'Song',
			artist: 'Author',
			artwork: [{ src: ARTWORK }]
		});
	});

	it('lists no artwork when the track has none', () => {
		expect(mediaMetadataOf(track({ artworkUrl: null })).artwork).toEqual([]);
	});
});

describe('positionStateOf', () => {
	it('converts the position and length to seconds', () => {
		expect(positionStateOf(track(), 30_000, 1)).toEqual({
			duration: 200,
			position: 30,
			playbackRate: 1
		});
	});

	it('passes the playback rate on, so the system bar keeps up with a sped-up track', () => {
		expect(positionStateOf(track(), 0, 1.3)?.playbackRate).toBe(1.3);
	});

	it('never puts the position past the end', () => {
		expect(positionStateOf(track(), 250_000, 1)?.position).toBe(200);
	});

	it('has no position for streams or tracks without a length', () => {
		expect(positionStateOf(track({ isStream: true }), 0, 1)).toBeNull();
		expect(positionStateOf(track({ durationMs: 0 }), 0, 1)).toBeNull();
	});
});

describe('seekPositionMs', () => {
	it('converts seconds to whole milliseconds', () => {
		expect(seekPositionMs(12.3456)).toBe(12_346);
	});

	it('never goes below zero', () => {
		expect(seekPositionMs(-1)).toBe(0);
	});
});
