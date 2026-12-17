/**
 * Assembles the bot: Discord client, Lavalink manager and nodes, the player service with
 * autoplay, the recommender and radios, wired to the gateway events. Started once from the server `init` hook.
 */
import { once } from 'node:events';
import { Events, GatewayDispatchEvents, type Client } from 'discord.js';
import { createDiscordClient } from '../discord/client.ts';
import { createLavalinkManager } from '../lavalink/lavalink-manager.ts';
import { LavalinkAudioProvider } from '../lavalink/lavalink-provider.ts';
import type { NodeDirectory } from '../lavalink/node-directory.ts';
import { NodePool } from '../lavalink/node-pool.ts';
import { forwardVoicePacket } from '../lavalink/voice-packets.ts';
import type { Logger } from '../logger.ts';
import type { HistoryRepository } from '../history/history-repository.ts';
import type { PlayerRegistry } from '../player/player-registry.ts';
import { PlayerService } from '../player/player-service.ts';
import { RecommendedAutoplay } from '../recommendations/recommended-autoplay.ts';
import { RadioBuilder } from '../recommendations/radio.ts';
import { Recommender } from '../recommendations/recommender.ts';
import { RelatedTracks } from '../recommendations/related-tracks.ts';
import type { GuildSettingsRepository } from '../settings/guild-settings-repository.ts';
import { createChannelAnnounce } from './channel-announce.ts';
import { BRAND_ICON_PATH } from './embeds/embed-style.ts';
import { nowPlayingEmbed } from './embeds/now-playing-embed.ts';
import { guildTranslator } from './guild-translator.ts';
import { NowPlayingPanels } from './panel/now-playing-panels.ts';
import { panelComponents } from './panel/panel-buttons.ts';
import { createInteractionHandler } from './events/interaction-create.ts';
import { createVoiceStateHandler } from './events/voice-state-update.ts';
import { TrackFailureAnnouncer } from './track-failure-announcer.ts';
import { summarizeNode } from '../lavalink/node-summary.ts';
import type { AdminNode } from '#lib/types/admin.ts';
import type { LyricsService } from '../lyrics/lyrics-service.ts';
export interface BotOptions {
	readonly token: string;
	readonly clientId: string;
	readonly directory: NodeDirectory;
	readonly registry: PlayerRegistry;
	readonly history: HistoryRepository;
	readonly settings: GuildSettingsRepository;
	/** Public URL of the web app, without a trailing slash, to link guild pages from Discord. */
	readonly publicUrl: string | undefined;
	/** Whether Activities are enabled for the app, so the panel can open the web player in Discord. */
	readonly activityEnabled: boolean;
	readonly lyrics: LyricsService;
	readonly logger: Logger;
}

export interface Bot {
	readonly client: Client;
	readonly players: PlayerService;
	readonly recommender: Recommender;
	readonly radio: RadioBuilder;
	/** The Lavalink nodes connected now, best first. */
	nodes(): AdminNode[];
	/** Logs in and connects to Lavalink. Resolves once the bot is ready. */
	start(): Promise<void>;
	/** Destroys every player, then disconnects from Lavalink and Discord. */
	stop(): Promise<void>;
}

export function createBot(options: BotOptions): Bot {
	const { logger: log } = options;
	const client = createDiscordClient();
	const manager = createLavalinkManager({
		clientId: options.clientId,
		sendToShard: (guildId, payload) => client.guilds.cache.get(guildId)?.shard.send(payload)
	});
	const pool = new NodePool(manager, options.directory, log);
	const provider = new LavalinkAudioProvider(manager, pool, log);
	const related = new RelatedTracks(provider);
	const recommender = new Recommender(related, options.history);
	const autoplay = new RecommendedAutoplay(options.settings, recommender);
	const players = new PlayerService(options.registry, provider, log, autoplay);
	const radio = new RadioBuilder(
		related,
		async (guildId, query) => (await players.search(guildId, query)).tracks
	);

	const guildWebUrl = (guildId: string, path = ''): string | null =>
		options.publicUrl === undefined ? null : `${options.publicUrl}/guilds/${guildId}${path}`;
	const announcer = new TrackFailureAnnouncer(
		options.registry,
		createChannelAnnounce(client, guildWebUrl, log),
		log
	);
	const brandIconUrl =
		options.publicUrl === undefined ? null : `${options.publicUrl}${BRAND_ICON_PATH}`;
	// The panel is read by the whole channel, so it uses the guild's language.
	const panels = new NowPlayingPanels(
		options.registry,
		(guildId, snapshot) => {
			const t = guildTranslator(client, guildId);
			const webUrl = guildWebUrl(guildId);
			return {
				embeds: [nowPlayingEmbed(snapshot, t, brandIconUrl)],
				components: panelComponents(snapshot, webUrl, t, options.activityEnabled)
			};
		},
		log
	);
	const onInteraction = createInteractionHandler({
		players,
		panels,
		brandIconUrl,
		lyrics: options.lyrics,
		radio,
		guildWebUrl,
		announcer,
		log
	});
	const onVoiceState = createVoiceStateHandler(players);
	client.on(Events.InteractionCreate, (interaction) => void onInteraction(interaction));
	client.on(Events.VoiceStateUpdate, (oldState, newState) => {
		onVoiceState(oldState, newState).catch((error: unknown) => {
			log.error('voice state handling failed', { guildId: newState.guild.id, error });
		});
	});
	client.on(Events.Error, (error) => {
		log.error('discord client error', { error });
	});
	for (const [event, type] of [
		[GatewayDispatchEvents.VoiceStateUpdate, 'VOICE_STATE_UPDATE'],
		[GatewayDispatchEvents.VoiceServerUpdate, 'VOICE_SERVER_UPDATE']
	] as const) {
		client.ws.on(event, (data: unknown) => {
			forwardVoicePacket(manager, type, data).catch((error: unknown) => {
				log.warn('voice packet forwarding failed', { type, error });
			});
		});
	}

	return {
		client,
		players,
		recommender,
		radio,
		nodes: () => pool.connectedNodes().map(summarizeNode),
		async start() {
			const ready = once(client, Events.ClientReady);
			await client.login(options.token);
			await ready;
			const user = client.user;
			if (user === null) throw new Error('discord client ready without a user');
			log.info('discord bot ready', { user: user.tag, guilds: client.guilds.cache.size });
			await pool.start({ id: user.id, username: user.username });
		},
		async stop() {
			await options.registry.destroyAll();
			pool.stop();
			await client.destroy();
		}
	};
}
