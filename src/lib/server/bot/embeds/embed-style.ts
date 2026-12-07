/**
 * What every bot embed shares: colors, and how tracks, requesters and durations are written.
 * Pure helpers, so the embeds built from them can be tested without Discord.
 */
import { escapeMarkdown, type EmbedAuthorOptions } from 'discord.js';
import type { CommandContext } from '../command-context.ts';
import {
	AUTOPLAY_REQUESTER,
	type QueueEntry,
	type Requester,
	type Track
} from '#lib/types/player.ts';
import { formatDuration } from '#lib/utils/format-duration.ts';

/** Translates bot text: into the caller's locale for replies, the guild's for the panel. */
export type Translate = CommandContext['t'];

/** Side colors of the embeds: the brand green (the web's `--color-accent`) and Discord's red. */
export const EMBED_COLORS = { accent: 0x1db954, danger: 0xed4245 } as const;

/** Longest embed title Discord accepts. */
const MAX_TITLE_LENGTH = 256;

/** Segments of the text progress bar in `/queue`. */
const PROGRESS_SEGMENTS = 14;

/** Path of the app logo under the public URL. A PNG: Discord does not show SVG in embeds. */
export const BRAND_ICON_PATH = '/logo.png';

/**
 * The header line of an embed, with the app logo beside it when it has a public URL to load it
 * from (Discord fetches it, so a local address would not work).
 */
export function brandedAuthor(name: string, iconUrl: string | null): EmbedAuthorOptions {
	return iconUrl === null ? { name } : { name, iconURL: iconUrl };
}

/** A track title for an embed title: escaped and cut to Discord's limit. */
export function embedTitle(title: string): string {
	const escaped = escapeMarkdown(title);
	return escaped.length <= MAX_TITLE_LENGTH
		? escaped
		: `${escaped.slice(0, MAX_TITLE_LENGTH - 1)}…`;
}

/** A track's length, or the "live" label for streams. */
export function trackLength(track: Track, t: Translate): string {
	return track.isStream ? t('bot.live') : formatDuration(track.durationMs);
}

/** `**Title** · Author`, escaped, for lists. */
export function trackLine(track: Track): string {
	return `**${escapeMarkdown(track.title)}** · ${escapeMarkdown(track.author)}`;
}

/** Who added a track: a mention (embeds never ping), or the autoplay label. */
export function requesterLabel(requester: Requester, t: Translate): string {
	return requester.id === AUTOPLAY_REQUESTER.id ? t('bot.autoplay') : `<@${requester.id}>`;
}

/** Total length of `entries`, leaving out streams, which have none. */
export function totalDurationMs(entries: readonly QueueEntry[]): number {
	return entries.reduce(
		(sum, entry) => sum + (entry.track.isStream ? 0 : entry.track.durationMs),
		0
	);
}

/** `1:23 ▬▬▬🔘▬▬▬ 3:45`: where the current track is. */
export function progressBar(positionMs: number, durationMs: number): string {
	const ratio = durationMs > 0 ? Math.min(Math.max(positionMs / durationMs, 0), 1) : 0;
	const knob = Math.min(Math.round(ratio * PROGRESS_SEGMENTS), PROGRESS_SEGMENTS - 1);
	const bar = Array.from({ length: PROGRESS_SEGMENTS }, (_, index) =>
		index === knob ? '🔘' : '▬'
	).join('');
	return `\`${formatDuration(positionMs)}\` ${bar} \`${formatDuration(durationMs)}\``;
}
