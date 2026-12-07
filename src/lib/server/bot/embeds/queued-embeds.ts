import { EmbedBuilder, escapeMarkdown } from 'discord.js';
import {
	brandedAuthor,
	EMBED_COLORS,
	embedTitle,
	requesterLabel,
	totalDurationMs,
	trackLength,
	type Translate
} from './embed-style.ts';
import type { PlayerSnapshot, QueueEntry } from '#lib/types/player.ts';
import { formatDuration } from '#lib/utils/format-duration.ts';

/**
 * Roughly how long until the upcoming entry at `position` (1-based) starts: the rest of the
 * current track plus the entries before it. Streams count as zero, since they have no end.
 */
export function waitUntilMs(snapshot: PlayerSnapshot, position: number): number {
	const current = snapshot.current?.track;
	const rest =
		current === undefined || current.isStream
			? 0
			: Math.max(current.durationMs - snapshot.positionMs, 0);
	return rest + totalDurationMs(snapshot.upcoming.slice(0, Math.max(position - 1, 0)));
}

/**
 * One track added behind others: where it is and roughly when it plays.
 * @param position 1-based, among the upcoming entries.
 * @param waitMs time until it starts: the rest of the current track plus the ones before it.
 * @param iconUrl the app logo for the header, or `null` without a public URL.
 */
export function queuedEmbed(
	entry: QueueEntry,
	position: number,
	waitMs: number,
	t: Translate,
	iconUrl: string | null = null
): EmbedBuilder {
	const { track } = entry;
	const embed = new EmbedBuilder()
		.setColor(EMBED_COLORS.accent)
		.setAuthor(brandedAuthor(t('bot.queued.title'), iconUrl))
		.setTitle(embedTitle(track.title))
		.setDescription(`${escapeMarkdown(track.author)} · \`${trackLength(track, t)}\``)
		.addFields(
			{ name: t('bot.queued.position'), value: `#${String(position)}`, inline: true },
			{ name: t('bot.queued.wait'), value: formatDuration(waitMs), inline: true },
			{ name: t('bot.requestedBy'), value: requesterLabel(entry.requester, t), inline: true }
		);
	if (track.uri !== null) embed.setURL(track.uri);
	if (track.artworkUrl !== null) embed.setThumbnail(track.artworkUrl);
	return embed;
}

/**
 * A whole playlist added: its name, size and length.
 * @param iconUrl the app logo for the header, or `null` without a public URL.
 */
export function playlistQueuedEmbed(
	name: string,
	entries: readonly QueueEntry[],
	t: Translate,
	iconUrl: string | null = null
): EmbedBuilder {
	const artwork =
		entries.find((entry) => entry.track.artworkUrl !== null)?.track.artworkUrl ?? null;
	const embed = new EmbedBuilder()
		.setColor(EMBED_COLORS.accent)
		.setAuthor(brandedAuthor(t('bot.playlistQueued.title'), iconUrl))
		.setTitle(embedTitle(name))
		.setDescription(
			t('bot.playlistQueued.summary', {
				count: entries.length,
				duration: formatDuration(totalDurationMs(entries))
			})
		);
	if (artwork !== null) embed.setThumbnail(artwork);
	return embed;
}
