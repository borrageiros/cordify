/**
 * Tracks the server has shown to the web (search results, history), under random ids. Web
 * actions name tracks by these ids instead of sending track data, because an encoded track
 * made up by a client could make the bot play any URL. Kept in memory, most recently used last.
 */
import { randomUUID } from 'node:crypto';
import { AppError } from '../errors.ts';
import type { Track } from '#lib/types/player.ts';
import type { CatalogTrack } from '#lib/types/catalog.ts';
import { trackKey } from '#lib/utils/track-key.ts';

/** How long an id stays valid after it was last issued or used. */
export const CATALOG_TTL_MS = 6 * 60 * 60_000;
/** Most tracks kept; the least recently used go first. */
export const CATALOG_MAX_SIZE = 10_000;

interface Item {
	readonly track: Track;
	expiresAt: number;
}

export class TrackCatalog {
	/** In insertion order, which is use order: every touch moves an item to the end. */
	readonly #items = new Map<string, Item>();
	readonly #idByKey = new Map<string, string>();

	constructor(
		private readonly now: () => number = Date.now,
		private readonly createId: () => string = randomUUID
	) {}

	/** The id of `track`, the same while it stays in the catalog. */
	issue(track: Track): CatalogTrack {
		const key = trackKey(track);
		const id = this.#idByKey.get(key) ?? this.createId();
		this.#idByKey.set(key, id);
		this.#touch(id, track);
		this.#evict();
		return { id, track };
	}

	/** Issues ids for a list of tracks, in order. */
	issueAll(tracks: readonly Track[]): CatalogTrack[] {
		return tracks.map((track) => this.issue(track));
	}

	/**
	 * The tracks behind `ids`, in order.
	 * @throws {AppError} `TRACK_EXPIRED` if any id is unknown or too old.
	 */
	resolve(ids: readonly string[]): Track[] {
		return ids.map((id) => {
			const item = this.#items.get(id);
			if (item === undefined || item.expiresAt <= this.now()) {
				throw new AppError('TRACK_EXPIRED', 'unknown or expired track id');
			}
			this.#touch(id, item.track);
			return item.track;
		});
	}

	#touch(id: string, track: Track): void {
		this.#items.delete(id);
		this.#items.set(id, { track, expiresAt: this.now() + CATALOG_TTL_MS });
	}

	#evict(): void {
		for (const [id, item] of this.#items) {
			if (this.#items.size <= CATALOG_MAX_SIZE && item.expiresAt > this.now()) return;
			this.#items.delete(id);
			this.#idByKey.delete(trackKey(item.track));
		}
	}
}
