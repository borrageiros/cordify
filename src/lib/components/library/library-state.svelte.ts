/**
 * The signed-in user's library in the browser, for the open guild: which tracks are liked,
 * the playlist picker, and library changes. Reads the library from the guild layout's data,
 * and reloads it after each change.
 */
import { createContext } from 'svelte';
import { invalidate } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';
import type { WebError } from '#lib/types/errors.ts';
import { LIBRARY_DEPENDENCY, type LibraryAction, type TrackRef } from '#lib/types/library.ts';
import type { Track } from '#lib/types/player.ts';
import { postJson } from '#lib/utils/post-json.ts';
import { trackKey } from '#lib/utils/track-key.ts';

/** One for the whole app (set in the root layout); empty outside a guild's pages. */
export class LibraryState {
	/** `null` outside a guild's pages. */
	readonly view = $derived(page.data.library ?? null);
	readonly guildId = $derived(page.params.guildId ?? null);
	error: WebError | null = $state(null);
	/** Tracks waiting for the user to choose a playlist; `null` while the picker is closed. */
	picking: readonly TrackRef[] | null = $state(null);

	// Rebuilt by $derived when the library reloads and never mutated, so a plain Set is enough.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	readonly #liked = $derived(new Set(this.view?.likedKeys ?? []));

	isLiked(track: Track): boolean {
		return this.#liked.has(trackKey(track));
	}

	toggleLike(ref: TrackRef, track: Track): Promise<unknown> {
		return this.send({ type: this.isLiked(track) ? 'unlike' : 'like', track: ref });
	}

	/** Opens the playlist picker for these tracks. */
	pickPlaylist(refs: readonly TrackRef[]): void {
		this.picking = refs;
	}

	closePicker(): void {
		this.picking = null;
	}

	/**
	 * Sends a change and reloads the library. Resolves to the response body, or `undefined` if
	 * it failed, in which case `error` says why.
	 */
	async send(action: LibraryAction): Promise<unknown> {
		const guildId = this.guildId;
		if (guildId === null) return undefined;
		const result = await postJson(
			resolve('/guilds/[guildId=snowflake]/library/actions', { guildId }),
			action
		);
		if (!result.ok) {
			this.error = result.error;
			return undefined;
		}
		this.error = null;
		await invalidate(LIBRARY_DEPENDENCY);
		return result.body;
	}
}

export const [getLibrary, setLibrary] = createContext<LibraryState>();
