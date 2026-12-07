import { describe, expect, it } from 'vitest';
import {
	brandedAuthor,
	embedTitle,
	progressBar,
	requesterLabel,
	totalDurationMs,
	trackLength
} from './embed-style.ts';
import { t } from './test-helpers.ts';
import { entry, requester, track } from '#lib/server/player/test-helpers.ts';
import { AUTOPLAY_REQUESTER } from '#lib/types/player.ts';

describe('embed style', () => {
	it('writes the length of a track, or live for streams', () => {
		expect(trackLength(track('a', { durationMs: 90_000 }), t)).toBe('1:30');
		expect(trackLength(track('a', { isStream: true }), t)).toBe('LIVE');
	});

	it('mentions the requester, or labels autoplay', () => {
		expect(requesterLabel(requester, t)).toBe('<@user-1>');
		expect(requesterLabel(AUTOPLAY_REQUESTER, t)).toContain('Autoplay');
	});

	it('adds up durations, leaving out streams', () => {
		expect(totalDurationMs([entry('a'), entry('b', { isStream: true }), entry('c')])).toBe(360_000);
	});

	it('escapes titles and cuts them to the embed limit', () => {
		expect(embedTitle('**bold**')).toBe('\\*\\*bold\\*\\*');
		const long = embedTitle('x'.repeat(300));
		expect(long).toHaveLength(256);
		expect(long.endsWith('…')).toBe(true);
	});

	it('places the knob of the progress bar along the track', () => {
		expect(progressBar(0, 100_000).indexOf('🔘')).toBeLessThan(
			progressBar(90_000, 100_000).indexOf('🔘')
		);
		expect(progressBar(30_000, 100_000)).toMatch(/^`0:30` .+ `1:40`$/);
		expect(progressBar(500_000, 100_000).match(/🔘/g)).toHaveLength(1);
	});
});

describe('brandedAuthor', () => {
	it('adds the logo only when there is a URL to load it from', () => {
		expect(brandedAuthor('Queue', null)).toEqual({ name: 'Queue' });
		expect(brandedAuthor('Queue', 'https://x.example/logo.png')).toEqual({
			name: 'Queue',
			iconURL: 'https://x.example/logo.png'
		});
	});
});
