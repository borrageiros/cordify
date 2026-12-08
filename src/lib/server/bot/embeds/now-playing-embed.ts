import { EmbedBuilder, escapeMarkdown } from 'discord.js';
import {
	brandedAuthor,
	EMBED_COLORS,
	embedTitle,
	requesterLabel,
	totalDurationMs,
	trackLength,
	trackLine,
	type Translate
} from './embed-style.ts';
import { effectPresetOf } from '#lib/types/effects.ts';
import { presetOf } from '#lib/types/equalizer.ts';
import type { PlayerSnapshot } from '#lib/types/player.ts';
import { formatDuration } from '#lib/utils/format-duration.ts';

/**
 * The panel's embed: the current track with its link and cover, who asked for it, what comes
 * next and the player settings. Without a current track it says so; `null` means the player
 * is gone. Positions are left out: the panel is only edited on changes, so they would go stale.
 * @param iconUrl the app logo for the header, or `null` without a public URL.
 */
export function nowPlayingEmbed(
	snapshot: PlayerSnapshot | null,
	t: Translate,
	iconUrl: string | null = null
): EmbedBuilder {
	const embed = new EmbedBuilder().setColor(EMBED_COLORS.accent);
	if (snapshot === null) return embed.setDescription(t('bot.panel.ended'));
	const { current, upcoming } = snapshot;
	if (current === null) return embed.setDescription(t('bot.panel.idle'));

	const { track } = current;
	const playing = snapshot.status !== 'paused';
	embed
		.setAuthor(
			brandedAuthor(
				`${playing ? '▶️' : '⏸️'} ${t(playing ? 'bot.panel.playing' : 'bot.panel.paused')}`,
				iconUrl
			)
		)
		.setTitle(embedTitle(track.title))
		.setDescription(`${escapeMarkdown(track.author)} · \`${trackLength(track, t)}\``)
		.addFields(
			{ name: t('bot.requestedBy'), value: requesterLabel(current.requester, t), inline: true },
			{
				name: t('bot.panel.upNext'),
				value:
					upcoming[0] === undefined
						? t('bot.panel.queueEmpty')
						: `${trackLine(upcoming[0].track)}\n${t('bot.panel.queueSummary', {
								count: upcoming.length,
								duration: formatDuration(totalDurationMs(upcoming))
							})}`,
				inline: true
			}
		)
		.setFooter({ text: settingsLine(snapshot, t) });
	if (track.uri !== null) embed.setURL(track.uri);
	if (track.artworkUrl !== null) embed.setThumbnail(track.artworkUrl);
	return embed;
}

function settingsLine(snapshot: PlayerSnapshot, t: Translate): string {
	const parts = [
		t(`bot.panel.loop.${snapshot.loop}`),
		t('bot.panel.volume', { volume: snapshot.volume })
	];
	const preset = presetOf(snapshot.equalizer);
	if (preset !== 'flat') {
		const name = preset === null ? t('equalizer.custom') : t(`equalizer.presets.${preset}`);
		parts.push(t('bot.panel.equalizer', { preset: name }));
	}
	const effect = effectPresetOf(snapshot.effects);
	if (effect !== 'normal') {
		const name = effect === null ? t('effects.custom') : t(`effects.presets.${effect}`);
		parts.push(t('bot.panel.effect', { preset: name }));
	}
	if (snapshot.autoplay) parts.push(t('bot.panel.autoplayOn'));
	if (snapshot.sleep !== null) parts.push(t('bot.panel.sleepOn'));
	return parts.join(' · ');
}
