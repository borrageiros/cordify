import { z } from 'zod';
import type { LavalinkNode, Player, PlayOptions } from 'lavalink-client';
import { AppError } from '../errors.ts';
import type { Logger } from '../logger.ts';
import type { AudioBackend } from '../player/audio-backend.ts';
import { requiredFilters, toLavalinkFilters } from './effect-filters.ts';
import { toLavalinkBands } from './equalizer-bands.ts';
import type { NodePool } from './node-pool.ts';
import { toLavalinkTrack } from './track-mapping.ts';
import type { Effects } from '#lib/types/effects.ts';
import type { Equalizer } from '#lib/types/equalizer.ts';
import type { Track } from '#lib/types/player.ts';
import { withTimeout } from '#lib/utils/with-timeout.ts';

/** Name of the equalizer in the filters a node lists as enabled (`/v4/info`). */
const EQUALIZER_FILTER = 'equalizer';

/** Destroy reason used when the app destroys a player, to tell it apart from the library doing it. */
export const APP_DESTROY_REASON = 'AppDestroyed';

/** How long a node being left is waited for, so that both do not use the voice session at once. */
const RELEASE_TIMEOUT_MS = 2_000;

/** Progress after a retry that proves the new node is really playing. */
const PROGRESS_PROOF_MS = 1_000;

/** Lavalink's error body. `lavalink-client` returns it as if the request had worked. */
const errorResponseSchema = z.object({
	status: z.number().min(400),
	message: z.string().nullish()
});

interface CurrentPlayback {
	readonly track: Track;
	readonly playId: number;
	positionMs: number;
	/** A track is tried on a second node only once: if both fail, the track is the problem. */
	retried: boolean;
	/** The node that could not play it, and where, until the second one proves that it can. */
	failure: { readonly node: LavalinkNode; readonly positionMs: number } | null;
}

/**
 * `AudioBackend` on top of a `lavalink-client` player. A track that its node cannot play is tried
 * on another one. Events are wired by `LavalinkAudioProvider`.
 */
export class LavalinkBackend implements AudioBackend {
	#playback: CurrentPlayback | undefined;
	#switching: Promise<void> | undefined;
	/** Whether the player changed node and nothing has played there yet: it has no voice or filters. */
	#isNodeNew = false;

	/** @param isAlive whether the Lavalink player still exists; it may be destroyed by the library first. */
	constructor(
		private readonly player: Player,
		private readonly isAlive: () => boolean,
		private readonly pool: Pick<NodePool, 'alternativeTo' | 'blame' | 'evict'>,
		private readonly log: Logger
	) {}

	async play(track: Track, playId: number, volume: number): Promise<void> {
		// A track that starts halfway through a change of node would play on a node without voice.
		await this.#switching;
		const playback = { track, playId, positionMs: 0, retried: false, failure: null };
		this.#playback = playback;
		const { node } = this.player;
		try {
			await this.#start(playback, { volume });
		} catch (error) {
			if (!(await this.#tryElsewhere(playback, error, volume))) throw error;
			this.pool.evict(node, 'PlayRequestFailed');
		}
	}

	/**
	 * Tries playback `playId` on another node after the current one failed to play it, from where
	 * it was.
	 * @returns whether another node took it. If not, the track has failed for good.
	 */
	retryElsewhere(playId: number, error: unknown): Promise<boolean> {
		const playback = this.#playback;
		if (playback?.playId !== playId || playback.retried) return Promise.resolve(false);
		return this.#tryElsewhere(playback, error);
	}

	/** Records the progress of playback `playId`, which tells whether a retry has worked. */
	onPosition(playId: number, positionMs: number): void {
		const playback = this.#playback;
		if (playback?.playId !== playId) return;
		playback.positionMs = positionMs;
		const { failure } = playback;
		if (failure === null || positionMs < failure.positionMs + PROGRESS_PROOF_MS) return;
		playback.failure = null;
		this.pool.blame(failure.node, playback.track.identifier);
	}

	async stop(): Promise<void> {
		this.#playback = undefined;
		await this.player.stopPlaying(true, false);
	}

	async setPaused(paused: boolean): Promise<void> {
		await (paused ? this.player.pause() : this.player.resume());
	}

	async seek(positionMs: number): Promise<void> {
		await this.player.seek(positionMs);
	}

	async setVolume(volume: number): Promise<void> {
		await this.player.setVolume(volume);
	}

	/** Lavalink keeps the filter on the player across tracks, and the library moves it with it. */
	async setEqualizer(equalizer: Equalizer): Promise<void> {
		if (!this.#nodeHas([EQUALIZER_FILTER])) {
			throw new AppError('EQUALIZER_UNAVAILABLE', 'the node has the equalizer turned off');
		}
		await this.player.filterManager.setEQ(toLavalinkBands(equalizer));
	}

	/** Sets both filters, then sends them in one update; the equalizer goes along unchanged. */
	async setEffects(effects: Effects): Promise<void> {
		if (!this.#nodeHas(requiredFilters(effects))) {
			throw new AppError('EFFECTS_UNAVAILABLE', 'the node has an effect filter turned off');
		}
		const manager = this.player.filterManager;
		manager.data = { ...manager.data, ...toLavalinkFilters(effects) };
		await manager.applyPlayerFilters();
	}

	/**
	 * Whether the node has every filter in `names` enabled. Public nodes can turn filters off;
	 * a node whose info is not known yet gets the benefit of the doubt.
	 */
	#nodeHas(names: readonly string[]): boolean {
		const filters = this.player.node.info?.filters;
		return filters === undefined || names.every((name) => filters.includes(name));
	}

	/** Destroys the Lavalink player, which also makes the bot leave the voice channel. */
	async destroy(): Promise<void> {
		if (!this.isAlive()) return;
		await this.player.destroy(APP_DESTROY_REASON, true);
	}

	/** Sends the track to the player's node. @throws {Error} when the node refuses it. */
	async #start(
		{ track, playId }: CurrentPlayback,
		options: Pick<PlayOptions, 'volume' | 'position'>
	): Promise<void> {
		const { guildId, node, voice } = this.player;
		// Without voice data yet, it goes to the player's node when Discord sends it.
		const hasVoice = Boolean(voice.token && voice.endpoint && voice.sessionId);
		const response: unknown = await this.player.play({
			...options,
			...(this.#isNodeNew && hasVoice && { voice }),
			clientTrack: toLavalinkTrack(track, playId),
			paused: false
		});
		const failure = errorResponseSchema.safeParse(response);
		if (failure.success) {
			const { status, message } = failure.data;
			throw new Error(`node answered ${String(status)}: ${message ?? 'no message'}`);
		}
		this.log.info('track sent to node', { guildId, node: node.id, source: track.sourceName });
		if (!this.#isNodeNew) return;
		this.#isNodeNew = false;
		await this.#restoreFilters();
	}

	/** Moves the player to another node and starts `playback` there. Never throws. */
	async #tryElsewhere(
		playback: CurrentPlayback,
		error: unknown,
		volume = this.player.volume
	): Promise<boolean> {
		const { node, guildId } = this.player;
		const next = this.pool.alternativeTo(node, playback.track.sourceName);
		if (next === undefined) return false;

		const { positionMs } = playback;
		playback.retried = true;
		playback.failure = { node, positionMs };
		this.log.warn('node could not play the track, trying another', {
			guildId,
			node: node.id,
			next: next.id,
			error
		});
		this.#switching = this.#switchTo(next);
		await this.#switching;
		// The player may have moved on to another track, or be gone, in the meantime.
		if (this.#playback !== playback || !this.isAlive()) return false;

		try {
			await this.#start(playback, {
				volume,
				position: playback.track.isStream ? 0 : positionMs
			});
		} catch (retryError) {
			this.log.warn('the other node could not play it either', {
				guildId,
				node: next.id,
				error: retryError
			});
			return false;
		}
		return true;
	}

	/** Releases the guild on the current node, then makes `next` the player's node. */
	async #switchTo(next: LavalinkNode): Promise<void> {
		const { node, guildId } = this.player;
		try {
			await withTimeout(node.destroyPlayer(guildId), RELEASE_TIMEOUT_MS);
		} catch (error) {
			// Expected from a node that is not working; its session ends when it is evicted.
			this.log.debug('node did not release the player', { guildId, node: node.id, error });
		}
		this.player.node = next;
		this.#isNodeNew = true;
	}

	/** Filters live in the node, so a new one needs them again. Playing without them is fine. */
	async #restoreFilters(): Promise<void> {
		try {
			await this.player.filterManager.applyPlayerFilters();
		} catch (error) {
			const { guildId, node } = this.player;
			this.log.warn('could not restore the filters', { guildId, node: node.id, error });
		}
	}
}
