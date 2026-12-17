/**
 * `AudioProvider` on top of `lavalink-client`: creates Lavalink players on the best connected
 * node, searches with source fallback, and turns the library's events into `BackendEvents`.
 */
import type {
	LavalinkManager,
	LavalinkNode,
	Player,
	SearchResult as LavalinkSearchResult,
	Track as LavalinkTrack,
	TrackEndEvent,
	UnresolvedTrack
} from 'lavalink-client';
import { AppError } from '../errors.ts';
import type { Logger } from '../logger.ts';
import type { AudioBackend } from '../player/audio-backend.ts';
import type { AudioProvider, BackendEvents, SearchResult } from '../player/audio-provider.ts';
import { APP_DESTROY_REASON, LavalinkBackend } from './lavalink-backend.ts';
import type { TrackEndReason } from '../player/guild-player.ts';
import type { NodePool } from './node-pool.ts';
import {
	searchOnNodes,
	searchWithFallback,
	type LoadResponse,
	type SearchSourceEntry
} from './search.ts';
import { findRelated } from './related.ts';
import { fromLavalinkTrack, playIdOf } from './track-mapping.ts';
import type { Track } from '#lib/types/player.ts';

interface GuildAudio {
	readonly backend: LavalinkBackend;
	readonly events: BackendEvents;
}

export class LavalinkAudioProvider implements AudioProvider {
	readonly #guilds = new Map<string, GuildAudio>();
	/** Last exception per guild, attached to the track end that follows it. */
	readonly #lastError = new Map<string, unknown>();

	constructor(
		private readonly manager: LavalinkManager,
		private readonly pool: NodePool,
		private readonly log: Logger
	) {
		this.#listen();
	}

	async connect(
		guildId: string,
		voiceChannelId: string,
		events: BackendEvents
	): Promise<AudioBackend> {
		const node = this.pool.connectedNodes()[0];
		if (node === undefined) throw new AppError('NO_NODE_AVAILABLE', 'no connected node');

		await this.manager.getPlayer(guildId)?.destroy(APP_DESTROY_REASON, true);
		const player = this.manager.createPlayer({
			guildId,
			voiceChannelId,
			node: node.id,
			selfDeaf: true
		});
		const backend = new LavalinkBackend(
			player,
			() => this.manager.getPlayer(guildId) === player,
			this.pool,
			this.log
		);
		this.#guilds.set(guildId, { backend, events });
		try {
			await player.connect();
		} catch (cause) {
			this.#guilds.delete(guildId);
			await player.destroy(APP_DESTROY_REASON, true).catch(() => undefined);
			throw new AppError('VOICE_CONNECTION_FAILED', 'could not join the voice channel', { cause });
		}
		this.log.info('lavalink player created', { guildId, node: node.id });
		return backend;
	}

	search(guildId: string, query: string): Promise<SearchResult> {
		const own = this.manager.getPlayer(guildId)?.node;
		const ready = this.pool.connectedNodes();
		// The guild's own node first, so the results can surely be played there.
		const nodes =
			own !== undefined && ready.includes(own)
				? [own, ...ready.filter((node) => node !== own)]
				: ready;
		return searchOnNodes(
			nodes,
			(node) =>
				searchWithFallback(
					query,
					node.info?.sourceManagers ?? [],
					(q, source) => this.#load(node, q, source),
					this.log
				),
			this.log
		);
	}

	async related(guildId: string, seed: Track): Promise<readonly Track[]> {
		const node = this.#nodeFor(guildId);
		if (node === undefined) return [];
		return findRelated(
			seed,
			node.info?.sourceManagers ?? [],
			(q, source) => this.#load(node, q, source),
			this.log
		);
	}

	/** The guild's node if it has a player, so results can be played there; otherwise any. */
	#nodeFor(guildId: string): LavalinkNode | undefined {
		return this.manager.getPlayer(guildId)?.node ?? this.pool.connectedNodes()[0];
	}

	async #load(
		node: LavalinkNode,
		query: string,
		source: SearchSourceEntry | null
	): Promise<LoadResponse> {
		const result: LavalinkSearchResult = await node.search(
			source === null ? { query } : { query, source: source.prefix },
			undefined
		);
		return {
			loadType: result.loadType,
			tracks: result.tracks.flatMap((track) => toTracks(track)),
			playlistName: result.playlist?.name ?? null
		};
	}

	#listen(): void {
		const onEnd = (
			player: Player,
			track: LavalinkTrack | UnresolvedTrack | null,
			payload: unknown
		): void => {
			if (!isTrackEndEvent(payload)) return;
			const reason: TrackEndReason | null =
				payload.reason === 'finished'
					? 'finished'
					: payload.reason === 'loadFailed'
						? 'failed'
						: null;
			const playId = playIdOf(payload.track) ?? playIdOf(track);
			if (reason === null || playId === undefined) return;
			const error = this.#lastError.get(player.guildId);
			this.#lastError.delete(player.guildId);
			if (reason === 'failed') void this.#onFailure(player.guildId, playId, error);
			else this.#guilds.get(player.guildId)?.events.onTrackEnd(playId, reason);
		};
		this.manager.on('trackEnd', onEnd);
		this.manager.on('queueEnd', onEnd);

		this.manager.on('trackError', (player, _track, payload) => {
			const error = 'exception' in payload ? payload.exception : payload;
			this.log.warn('lavalink track error', {
				guildId: player.guildId,
				node: player.node.id,
				error
			});
			this.#lastError.set(player.guildId, error);
		});
		this.manager.on('trackStuck', (player, track, payload) => {
			const playId = playIdOf(payload.track) ?? playIdOf(track);
			if (playId === undefined) return;
			void this.#onFailure(player.guildId, playId, new Error('track stuck'));
		});
		this.manager.on('playerUpdate', (_old, player) => {
			const playId = playIdOf(player.queue.current);
			if (playId === undefined) return;
			const guild = this.#guilds.get(player.guildId);
			guild?.backend.onPosition(playId, player.lastPosition);
			guild?.events.onPositionUpdate(playId, player.lastPosition);
		});
		this.manager.on('playerDestroy', (player, reason) => {
			const events = this.#guilds.get(player.guildId)?.events;
			this.#guilds.delete(player.guildId);
			this.#lastError.delete(player.guildId);
			if (reason !== APP_DESTROY_REASON) events?.onLost(`lavalink: ${String(reason)}`);
		});
		this.manager.on('playerSocketClosed', (player, payload) => {
			this.log.warn('voice socket closed', {
				guildId: player.guildId,
				node: player.node.id,
				code: payload.code
			});
		});
	}

	/** Reports a failed track to the player, unless another node can play it. */
	async #onFailure(guildId: string, playId: number, error: unknown): Promise<void> {
		const guild = this.#guilds.get(guildId);
		if (guild === undefined || (await guild.backend.retryElsewhere(playId, error))) return;
		guild.events.onTrackEnd(playId, 'failed', error);
	}
}

function toTracks(track: LavalinkTrack | UnresolvedTrack): Track[] {
	const converted = fromLavalinkTrack(track);
	return converted === undefined ? [] : [converted];
}

function isTrackEndEvent(payload: unknown): payload is TrackEndEvent {
	return (
		typeof payload === 'object' &&
		payload !== null &&
		'type' in payload &&
		payload.type === 'TrackEndEvent'
	);
}
