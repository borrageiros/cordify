import { EmbedBuilder } from 'discord.js';
import {
	brandedAuthor,
	EMBED_COLORS,
	progressBar,
	requesterLabel,
	totalDurationMs,
	trackLength,
	trackLine,
	type Translate
} from './embed-style.ts';
import type { PlayerSnapshot } from '#lib/types/player.ts';
import { formatDuration } from '#lib/utils/format-duration.ts';

/** Upcoming entries listed; the rest are summarized as a count. */
export const QUEUE_PAGE_SIZE = 10;

/**
 * `/queue`: the current track with where it is, then the next entries, numbered as the
 * position options of the commands expect them.
 * @param iconUrl the app logo for the header, or `null` without a public URL.
 */
export function queueEmbed(
	snapshot: PlayerSnapshot | undefined,
	t: Translate,
	iconUrl: string | null = null
): EmbedBuilder {
	const embed = new EmbedBuilder().setColor(EMBED_COLORS.accent);
	const current = snapshot?.current ?? null;
	if (snapshot === undefined || current === null) return embed.setDescription(t('bot.queue.idle'));

	const { track } = current;
	const progress = track.isStream
		? `\`${t('bot.live')}\``
		: progressBar(snapshot.positionMs, track.durationMs);
	embed.setAuthor(brandedAuthor(t('bot.queue.title'), iconUrl)).addFields({
		name: t('bot.queue.nowPlaying'),
		value: `${trackLine(track)} · ${requesterLabel(current.requester, t)}\n${progress}`
	});
	if (track.artworkUrl !== null) embed.setThumbnail(track.artworkUrl);

	const { upcoming } = snapshot;
	if (upcoming.length === 0) {
		return embed.addFields({ name: t('bot.queue.upNext'), value: t('bot.queue.empty') });
	}

	const lines = upcoming
		.slice(0, QUEUE_PAGE_SIZE)
		.map(
			(entry, index) =>
				`\`${String(index + 1)}.\` ${trackLine(entry.track)} \`${trackLength(entry.track, t)}\``
		);
	const hidden = upcoming.length - QUEUE_PAGE_SIZE;
	if (hidden > 0) lines.push(t('bot.queue.more', { count: hidden }));
	return embed.addFields({ name: t('bot.queue.upNext'), value: lines.join('\n') }).setFooter({
		text: t('bot.queue.total', {
			count: upcoming.length,
			duration: formatDuration(totalDurationMs(upcoming))
		})
	});
}
