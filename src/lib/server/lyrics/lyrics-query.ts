/**
 * Turns a track into what to look its lyrics up by. YouTube titles carry noise, such as
 * "Artist - Song (Official Video) [4K]", and channel names are not always the artist's.
 */
import type { Track } from '#lib/types/player.ts';

export interface LyricsQuery {
	readonly trackName: string;
	readonly artistName: string;
}

/** Words that mark a bracketed part, or a suffix after a dash, as noise rather than title. */
const NOISE_WORDS =
	'official|oficial|video|vídeo|videoclip|clip|audio|lyrics?|letra|visuali[sz]er|hd|hq|4k|mv|m/v|remaster(?:ed)?|explicit|live|en vivo|version|versión';
const NOISY_BRACKETS = new RegExp(`\\s*[([][^)\\]]*\\b(?:${NOISE_WORDS})\\b[^)\\]]*[)\\]]`, 'gi');
const NOISY_SUFFIX = new RegExp(`\\s+[-–—]\\s+[^-–—]*\\b(?:${NOISE_WORDS})\\b.*$`, 'i');
const FEATURING = /\s*[([]?\s*\b(?:ft|feat|featuring)\b\.?\s[^)\]]*[)\]]?/gi;
const AFTER_PIPE = /\s*[|｜].*$/;
const TITLE_SEPARATOR = /\s+[-–—]\s+/;
/** Suffixes of YouTube channels that are not part of the artist's name. */
const CHANNEL_SUFFIX = /\s*(?:-\s*topic|vevo|official|oficial|tv)$/i;
/** YouTube's automatic artist channels ("Artist - Topic"): their titles are already clean. */
const TOPIC_CHANNEL = /\s-\sTopic$/i;
const YOUTUBE_SOURCES: ReadonlySet<string> = new Set(['youtube', 'youtubemusic']);

const tidy = (text: string): string => text.replace(/\s+/g, ' ').trim();

function withoutNoise(title: string): string {
	return tidy(
		title
			.replace(AFTER_PIPE, '')
			.replace(NOISY_BRACKETS, '')
			.replace(FEATURING, '')
			.replace(NOISY_SUFFIX, '')
	);
}

/** The song and artist to search for `track`'s lyrics. */
export function lyricsQuery(track: Pick<Track, 'title' | 'author' | 'sourceName'>): LyricsQuery {
	const title = withoutNoise(track.title);
	const artistName = tidy(track.author.replace(CHANNEL_SUFFIX, ''));
	const splitsTitle = YOUTUBE_SOURCES.has(track.sourceName) && !TOPIC_CHANNEL.test(track.author);
	const [before, ...after] = title.split(TITLE_SEPARATOR);
	if (splitsTitle && before !== undefined && after.length > 0) {
		return { artistName: tidy(before), trackName: tidy(after.join(' - ')) };
	}
	return { trackName: title, artistName };
}
