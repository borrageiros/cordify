import { requireVoiceAccess } from '#lib/server/access/voice-access.ts';
import type {
	CommandContext,
	CommandHandler,
	GuildCommandInteraction
} from '../command-context.ts';
import { playlistQueuedEmbed } from '../embeds/queued-embeds.ts';
import { deleteLater, QUEUED_LIFETIME_MS } from '../transient-message.ts';
import { AppError } from '#lib/server/errors.ts';
import type { Station } from '#lib/server/recommendations/radio.ts';
import { OPTIONS } from '#lib/types/commands.ts';
import type { QueuePosition } from '#lib/types/player.ts';
import { radioKindSchema } from '#lib/types/radio.ts';
import { trackKey } from '#lib/utils/track-key.ts';

/**
 * `/radio <kind> [query]`: queues the radio of a song or an artist. Without a query, the radio
 * of what is playing goes right after it; with one, the radio of the first result goes at the
 * end, like `/play`. When playback starts, the reply is the now-playing panel.
 */
export const radio: CommandHandler = async (interaction, context) => {
	const { players, voice, panels, brandIconUrl, webLink, t, log } = context;
	const { guildId } = interaction;
	const voiceChannelId = requireVoiceAccess(
		voice,
		interaction.user.id,
		players.find(guildId)?.voiceChannelId ?? null
	);
	const kind = radioKindSchema.safeParse(interaction.options.getString(OPTIONS.kind, true));
	if (!kind.success) throw new AppError('INVALID_REQUEST', 'unknown radio kind');
	const query = interaction.options.getString(OPTIONS.query)?.trim() ?? '';
	const current = players.find(guildId)?.snapshot().current ?? null;
	if (query === '' && current === null) throw new AppError('NOTHING_PLAYING', 'no current track');
	await interaction.deferReply();

	const { station, position } = await stationFor(interaction, context, kind.data, query);
	if (station.tracks.length === 0) {
		throw new AppError('NO_RESULTS', 'empty radio', { params: { query: station.name } });
	}
	const result = await players.enqueue({
		guildId,
		voiceChannelId,
		tracks: station.tracks,
		position,
		requester: { id: interaction.user.id, displayName: interaction.member.displayName }
	});

	if (result.startedPlaying) {
		const message = await interaction.editReply(panels.content(guildId));
		await panels.adopt(guildId, message);
		return;
	}
	const name = t('radio.name', { name: station.name });
	await interaction.editReply({
		embeds: [playlistQueuedEmbed(name, result.entries, t, brandIconUrl)],
		components: webLink(guildId)
	});
	deleteLater(() => interaction.deleteReply(), QUEUED_LIFETIME_MS, log, { guildId });
};

/** The radio asked for, and where it goes: after the current song, or at the end. */
async function stationFor(
	interaction: GuildCommandInteraction,
	{ players, radio: radios }: CommandContext,
	kind: Station['kind'],
	query: string
): Promise<{ station: Station; position: QueuePosition }> {
	const { guildId } = interaction;
	const current = players.find(guildId)?.snapshot().current ?? null;
	if (query === '' && current !== null) {
		const station = await radios.around(guildId, kind, current.track);
		// The song is already playing: its radio follows it.
		const playing = trackKey(current.track);
		const tracks = station.tracks.filter((track) => trackKey(track) !== playing);
		return { station: { ...station, tracks }, position: 'next' };
	}
	if (kind === 'artist')
		return { station: await radios.ofArtist(guildId, query), position: 'last' };
	const [first] = (await players.search(guildId, query)).tracks;
	if (first === undefined) throw new AppError('NO_RESULTS', 'no results', { params: { query } });
	return { station: await radios.around(guildId, kind, first), position: 'last' };
}
