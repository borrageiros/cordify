import { describe, expect, it } from 'vitest';
import { nowPlayingEmbed } from './now-playing-embed.ts';
import { errorEmbed, noticeEmbed } from './notice-embeds.ts';
import { QUEUE_PAGE_SIZE, queueEmbed } from './queue-embed.ts';
import { playlistQueuedEmbed, queuedEmbed, waitUntilMs } from './queued-embeds.ts';
import { EMBED_COLORS } from './embed-style.ts';
import { t } from './test-helpers.ts';
import { entry, snapshot } from '#lib/server/player/test-helpers.ts';
import { FLAT_EQUALIZER, PRESET_LEVELS } from '#lib/types/equalizer.ts';
import { AUTOPLAY_REQUESTER } from '#lib/types/player.ts';

const linked = { uri: 'https://example.com/a', artworkUrl: 'https://example.com/a.jpg' };

describe('nowPlayingEmbed', () => {
	it('links the current track, shows its cover, requester and what comes next', () => {
		const data = nowPlayingEmbed(
			snapshot('now', ['next', 'later'], {
				current: entry('now', linked),
				loop: 'queue',
				volume: 40
			}),
			t
		).toJSON();

		expect(data).toMatchObject({
			title: 'now',
			url: linked.uri,
			thumbnail: { url: linked.artworkUrl }
		});
		expect(data.author?.name).toContain('Now playing');
		expect(data.fields?.[0]?.value).toBe('<@user-1>');
		expect(data.fields?.[1]?.value).toContain('**next**');
		expect(data.fields?.[1]?.value).toContain('2 songs');
		expect(data.footer?.text).toBe('Repeating the queue · Volume 40%');
	});

	it('shows the app logo in the header when given', () => {
		const icon = 'https://cordify.example.com/logo.png';
		expect(nowPlayingEmbed(snapshot('now'), t, icon).toJSON().author?.icon_url).toBe(icon);
		expect(nowPlayingEmbed(snapshot('now'), t).toJSON().author?.icon_url).toBeUndefined();
	});

	it('says when it is paused and when autoplay is on', () => {
		const data = nowPlayingEmbed(
			snapshot('now', [], { status: 'paused', autoplay: true }),
			t
		).toJSON();
		expect(data.author?.name).toContain('Paused');
		expect(data.footer?.text).toContain('Autoplay on');
		expect(data.fields?.[1]?.value).toBe('Nothing queued');
	});

	it('shows the equalizer unless it is flat, naming its preset or calling it custom', () => {
		const footer = (equalizer: typeof FLAT_EQUALIZER) =>
			nowPlayingEmbed(snapshot('now', [], { equalizer }), t).toJSON().footer?.text;
		expect(footer(FLAT_EQUALIZER)).not.toContain('EQ');
		expect(footer(PRESET_LEVELS.rock)).toContain('EQ Rock');
		expect(footer({ ...FLAT_EQUALIZER, mid: 2 })).toContain('EQ Custom');
	});

	it('marks tracks that autoplay added', () => {
		const current = { ...entry('now'), requester: AUTOPLAY_REQUESTER };
		expect(
			nowPlayingEmbed(snapshot('now', [], { current }), t).toJSON().fields?.[0]?.value
		).toContain('Autoplay');
	});

	it('says nothing is playing, or that the player is gone', () => {
		expect(nowPlayingEmbed(snapshot(null), t).toJSON().description).toContain('Nothing is playing');
		expect(nowPlayingEmbed(null, t).toJSON().description).toBe('Playback ended.');
	});
});

describe('queueEmbed', () => {
	it('says nothing is playing without a player or a current track', () => {
		expect(queueEmbed(undefined, t).toJSON().description).toBe('Nothing is playing.');
		expect(queueEmbed(snapshot(null, ['a']), t).toJSON().description).toBe('Nothing is playing.');
	});

	it('shows the current track with its progress, and the next ones numbered', () => {
		const data = queueEmbed(snapshot('now', ['next'], { positionMs: 60_000 }), t).toJSON();
		expect(data.fields?.[0]?.value).toContain('**now**');
		expect(data.fields?.[0]?.value).toContain('`1:00`');
		expect(data.fields?.[1]?.value).toContain('`1.` **next**');
		expect(data.footer?.text).toBe('1 songs · 3:00 in total');
	});

	it('summarizes entries past the first page', () => {
		const upcoming = Array.from({ length: QUEUE_PAGE_SIZE + 3 }, (_, i) => `t${String(i)}`);
		expect(queueEmbed(snapshot('now', upcoming), t).toJSON().fields?.[1]?.value).toContain(
			'3 more'
		);
	});

	it('escapes markdown in titles', () => {
		expect(queueEmbed(snapshot('**bold**', []), t).toJSON().fields?.[0]?.value).toContain(
			'\\*\\*bold\\*\\*'
		);
	});
});

describe('queued embeds', () => {
	it('counts the wait from the rest of the current track and the entries before', () => {
		const state = snapshot('now', ['a', 'b', 'c'], { positionMs: 60_000 });
		expect(waitUntilMs(state, 1)).toBe(120_000);
		expect(waitUntilMs(state, 3)).toBe(480_000);
		expect(
			waitUntilMs(snapshot('now', [], { current: entry('live', { isStream: true }) }), 1)
		).toBe(0);
	});

	it('says where a queued track is and when it plays', () => {
		const data = queuedEmbed(entry('song', linked), 3, 125_000, t).toJSON();
		expect(data).toMatchObject({ title: 'song', url: linked.uri });
		expect(data.fields?.map((field) => field.value)).toEqual(['#3', '2:05', '<@user-1>']);
	});

	it('summarizes a playlist', () => {
		const data = playlistQueuedEmbed('Mix', [entry('a'), entry('b', linked)], t).toJSON();
		expect(data).toMatchObject({ title: 'Mix', description: '2 songs · 6:00' });
		expect(data.thumbnail?.url).toBe(linked.artworkUrl);
	});
});

describe('notices', () => {
	it('uses the accent for notices and red for errors', () => {
		expect(noticeEmbed('ok').toJSON()).toMatchObject({
			color: EMBED_COLORS.accent,
			description: 'ok'
		});
		expect(errorEmbed('no').toJSON()).toMatchObject({
			color: EMBED_COLORS.danger,
			description: '❌ no'
		});
	});
});
