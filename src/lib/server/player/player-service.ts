/**
 * Entry point of the player domain for the interfaces (Discord commands, web actions).
 * Creates players on demand, connected to their audio backend, and removes them when the bot
 * leaves. Access is checked by the caller before getting here.
 */
import { AppError } from '../errors.ts';
import type { Logger } from '../logger.ts';
import type { AudioProvider, SearchResult } from './audio-provider.ts';
import { NO_AUTOPLAY, type AutoplaySource } from './autoplay.ts';
import type { GuildPlayer } from './guild-player.ts';
import type { PlayerRegistry } from './player-registry.ts';
import type { QueueEntry, QueuePosition, Requester, Track } from '#lib/types/player.ts';

/** Who wants to add music, and to which guild and channel. */
export interface QueueRequest {
	readonly guildId: string;
	readonly voiceChannelId: string;
	readonly requester: Requester;
}

export interface PlayRequest extends QueueRequest {
	readonly query: string;
}

export interface EnqueueRequest extends QueueRequest {
	readonly tracks: readonly Track[];
	readonly position: QueuePosition;
}

export interface EnqueueResult {
	readonly entries: readonly QueueEntry[];
	/** Whether the first entry started playing right away. */
	readonly startedPlaying: boolean;
	/** 1-based position of the first entry among the upcoming ones, when it did not start. */
	readonly position: number;
}

export interface PlayResult extends EnqueueResult {
	readonly playlistName: string | null;
}

export class PlayerService {
	/** Joins in progress, so two commands at once in a guild without a player join only once. */
	readonly #joining = new Map<string, Promise<GuildPlayer>>();

	constructor(
		private readonly registry: PlayerRegistry,
		private readonly provider: AudioProvider,
		private readonly log: Logger,
		/** Given to every player created; off when left out. */
		private readonly autoplay: AutoplaySource = NO_AUTOPLAY
	) {}

	/** The guild's player, if the bot is in a voice channel there. */
	find(guildId: string): GuildPlayer | undefined {
		return this.registry.get(guildId);
	}

	/**
	 * The guild's player.
	 * @throws {AppError} `NOTHING_PLAYING` when the bot is not in a voice channel there.
	 */
	require(guildId: string): GuildPlayer {
		const player = this.registry.get(guildId);
		if (player === undefined) throw new AppError('NOTHING_PLAYING', 'guild has no player');
		return player;
	}

	/**
	 * Resolves a link or searches text, trying each music source in order.
	 * @throws {AppError} `NO_RESULTS`, plus the errors of `AudioProvider.search`.
	 */
	async search(guildId: string, query: string): Promise<SearchResult> {
		const result = await this.provider.search(guildId, query);
		if (result.tracks.length === 0) {
			throw new AppError('NO_RESULTS', 'search returned nothing', { params: { query } });
		}
		return result;
	}

	/**
	 * Searches `query` and adds the first result, or the whole playlist for a playlist link, at
	 * the end of the queue.
	 * @throws {AppError} the errors of `search` and `enqueue`.
	 */
	async play(request: PlayRequest): Promise<PlayResult> {
		const result = await this.search(request.guildId, request.query);
		const tracks = result.playlistName === null ? result.tracks.slice(0, 1) : result.tracks;
		const added = await this.enqueue({ ...request, tracks, position: 'last' });
		return { ...added, playlistName: result.playlistName };
	}

	/**
	 * Adds tracks to the guild's queue at `position`, joining the voice channel first if needed.
	 * @throws {AppError} the errors of `AudioProvider.connect` and `GuildPlayer.enqueue`.
	 */
	async enqueue(request: EnqueueRequest): Promise<EnqueueResult> {
		const player = this.registry.get(request.guildId) ?? (await this.#joinOnce(request));
		const entries = await player.enqueue(request.tracks, request.requester, request.position);
		const first = entries[0]?.entryId;
		const snapshot = player.snapshot();
		return {
			entries,
			startedPlaying: snapshot.current?.entryId === first,
			position: snapshot.upcoming.findIndex((entry) => entry.entryId === first) + 1
		};
	}

	/** Destroys the guild's player: the bot leaves and the queue is gone. */
	leave(guildId: string, reason: string): Promise<void> {
		if (this.registry.get(guildId) === undefined) return Promise.resolve();
		this.log.info('leaving voice channel', { guildId, reason });
		return this.registry.destroy(guildId);
	}

	#joinOnce(request: QueueRequest): Promise<GuildPlayer> {
		const pending = this.#joining.get(request.guildId);
		if (pending !== undefined) return pending;

		const join = this.#join(request).finally(() => this.#joining.delete(request.guildId));
		this.#joining.set(request.guildId, join);
		return join;
	}

	async #join(request: QueueRequest): Promise<GuildPlayer> {
		// Backend events can only reach the player once it exists, right after `connect`.
		const target: { player?: GuildPlayer } = {};
		const backend = await this.provider.connect(request.guildId, request.voiceChannelId, {
			onTrackEnd: (playId, reason, error) =>
				void target.player?.handleTrackEnd(playId, reason, error),
			onPositionUpdate: (playId, positionMs) =>
				target.player?.handlePositionUpdate(playId, positionMs),
			onLost: (reason) => void this.leave(request.guildId, reason)
		});
		target.player = this.registry.create({
			guildId: request.guildId,
			voiceChannelId: request.voiceChannelId,
			backend,
			autoplay: this.autoplay,
			onSleep: () => void this.leave(request.guildId, 'sleep timer')
		});
		return target.player;
	}
}
