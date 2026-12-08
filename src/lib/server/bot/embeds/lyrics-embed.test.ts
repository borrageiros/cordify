import { describe, expect, it } from 'vitest';
import { lyricsEmbed, MAX_DESCRIPTION_LENGTH } from './lyrics-embed.ts';
import { t } from './test-helpers.ts';
import { track } from '#lib/server/player/test-helpers.ts';

const WEB_URL = 'https://example.com/guilds/1/lyrics';

describe('lyricsEmbed', () => {
	it('shows the lines of synced lyrics as text, linking the title to the web', () => {
		const data = lyricsEmbed(
			track('Song'),
			{
				kind: 'synced',
				lines: [
					{ timeMs: 0, text: 'first' },
					{ timeMs: 1, text: 'second' }
				]
			},
			t,
			WEB_URL
		).toJSON();
		expect(data).toMatchObject({ title: 'Song', url: WEB_URL, description: 'first\nsecond' });
	});

	it('says when there are no lyrics, or the song is instrumental', () => {
		expect(lyricsEmbed(track('Song'), { kind: 'notFound' }, t, null).toJSON().description).toBe(
			t('web.lyrics.notFound')
		);
		expect(lyricsEmbed(track('Song'), { kind: 'instrumental' }, t, null).toJSON().description).toBe(
			t('web.lyrics.instrumental')
		);
	});

	it('cuts long lyrics on a whole line, pointing to the web for the rest', () => {
		const lines = Array.from({ length: 400 }, (_, index) => `line number ${String(index)}`);
		const description = lyricsEmbed(track('Song'), { kind: 'plain', lines }, t, WEB_URL).toJSON()
			.description;
		expect(description?.length).toBeLessThanOrEqual(MAX_DESCRIPTION_LENGTH);
		expect(description).toContain(t('bot.lyricsTruncated'));
		expect(description?.split('\n').at(0)).toBe('line number 0');
		expect(description).not.toMatch(/line number \d+ line/);
	});
});
