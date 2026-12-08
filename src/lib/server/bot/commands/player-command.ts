import { requireVoiceAccess } from '#lib/server/access/voice-access.ts';
import { noticeEmbed } from '../embeds/notice-embeds.ts';
import { deleteLater, NOTICE_LIFETIME_MS } from '../transient-message.ts';
import type { GuildPlayer } from '#lib/server/player/guild-player.ts';
import type {
	CommandContext,
	CommandHandler,
	GuildCommandInteraction
} from '../command-context.ts';

/**
 * Runs the change and returns the public reply, a one-line notice. `players` is for changes
 * beyond the player itself, such as leaving the channel.
 */
export type PlayerCommandAction = (
	player: GuildPlayer,
	interaction: GuildCommandInteraction,
	t: CommandContext['t'],
	players: CommandContext['players']
) => Promise<string>;

/**
 * Builds the handler of a command that changes the guild's existing player: checks that the
 * caller is in the bot's channel, runs `action`, and replies publicly with its notice, which is
 * deleted after `NOTICE_LIFETIME_MS`.
 * Fails with `NOTHING_PLAYING` when the bot is not in a channel.
 */
export function playerCommand(action: PlayerCommandAction): CommandHandler {
	return async (interaction, { players, voice, webLink, t, log }) => {
		const player = players.require(interaction.guildId);
		requireVoiceAccess(voice, interaction.user.id, player.voiceChannelId);
		const notice = await action(player, interaction, t, players);
		await interaction.reply({
			embeds: [noticeEmbed(notice)],
			components: webLink(interaction.guildId)
		});
		deleteLater(() => interaction.deleteReply(), NOTICE_LIFETIME_MS, log, {
			guildId: interaction.guildId
		});
	};
}
