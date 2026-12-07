/**
 * Tells a guild's text channel when a track could not be played. Interactions only reply to
 * the command that started them, but failures happen later, while the queue advances on its
 * own, so the message goes to the channel of the guild's last command.
 */
import type { Logger } from '../logger.ts';
import type { GuildPlayer } from '../player/guild-player.ts';
import type { PlayerRegistry } from '../player/player-registry.ts';

/** Sends the failure message for `title` to a text channel. */
export type AnnounceFailure = (guildId: string, channelId: string, title: string) => Promise<void>;

export class TrackFailureAnnouncer {
	readonly #channels = new Map<string, string>();

	constructor(
		registry: PlayerRegistry,
		private readonly announce: AnnounceFailure,
		private readonly log: Logger
	) {
		registry.onCreate((player) => {
			this.#watch(player);
		});
	}

	/** Remembers the text channel where the guild's last command was used. */
	useChannel(guildId: string, channelId: string): void {
		this.#channels.set(guildId, channelId);
	}

	#watch(player: GuildPlayer): void {
		const { guildId } = player;
		player.subscribe((event) => {
			if (event.kind === 'destroyed') {
				this.#channels.delete(guildId);
				return;
			}
			if (event.kind !== 'trackFailed') return;

			const channelId = this.#channels.get(guildId);
			if (channelId === undefined) return;
			this.announce(guildId, channelId, event.entry.track.title).catch((error: unknown) => {
				this.log.warn('could not announce failed track', { guildId, channelId, error });
			});
		});
	}
}
