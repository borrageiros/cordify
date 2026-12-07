import type { ButtonInteraction } from 'discord.js';
import { requireVoiceAccess, type GuildVoiceView } from '../../access/voice-access.ts';
import type { GuildPlayer } from '../../player/guild-player.ts';
import type { PlayerService } from '../../player/player-service.ts';
import type { NowPlayingPanels } from './now-playing-panels.ts';
import type { PanelControl } from './panel-buttons.ts';
import { nextLoopMode } from '#lib/utils/next-loop-mode.ts';

export interface PanelButtonContext {
	readonly players: PlayerService;
	readonly voice: GuildVoiceView;
	readonly panels: NowPlayingPanels;
}

/** Runs a panel control on the player: the same methods the slash commands call. */
export function runPanelControl(player: GuildPlayer, control: PanelControl): Promise<void> {
	switch (control) {
		case 'previous':
			return player.previous();
		case 'toggle':
			return player.snapshot().status === 'paused' ? player.resume() : player.pause();
		case 'skip':
			return player.skip();
		case 'stop':
			return player.stop();
		case 'loop':
			return player.setLoop(nextLoopMode(player.snapshot().loop));
	}
}

/**
 * Handles a press on a panel button, with the same access check as the commands. The pressed
 * message becomes (or stays) the panel and shows the new state; nothing new is posted.
 * @throws {AppError} as the commands do; the caller replies privately.
 */
export async function handlePanelButton(
	interaction: ButtonInteraction<'cached'>,
	control: PanelControl,
	{ players, voice, panels }: PanelButtonContext
): Promise<void> {
	const player = players.require(interaction.guildId);
	requireVoiceAccess(voice, interaction.user.id, player.voiceChannelId);
	await runPanelControl(player, control);
	await interaction.deferUpdate();
	await panels.adopt(interaction.guildId, interaction.message);
}
