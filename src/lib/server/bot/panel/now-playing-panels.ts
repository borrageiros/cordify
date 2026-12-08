/**
 * Keeps one now-playing panel per guild up to date. The panel is a single message, edited in
 * place when the player changes, so it never posts a new message (or a notification) per
 * track. A `/play` that starts playback creates it; pressing a button on an older panel makes
 * that message the panel instead.
 *
 * It leaves no trace in the channel: the panel is deleted once nothing is loaded (the queue ran
 * out, or `/stop`), when the player is gone, and when another message becomes the panel. A
 * paused track keeps it.
 */
import type { BaseMessageOptions } from 'discord.js';
import type { Logger } from '../../logger.ts';
import type { GuildPlayer } from '../../player/guild-player.ts';
import type { PlayerRegistry } from '../../player/player-registry.ts';
import type { PlayerSnapshot } from '#lib/types/player.ts';

/** Waits this long after a change before editing, so a burst of changes is one edit. */
export const PANEL_EDIT_DELAY_MS = 1_000;

/** The part of a Discord message the panel needs: `Message` satisfies it. */
export interface PanelMessage {
	readonly id: string;
	edit(options: BaseMessageOptions): Promise<unknown>;
	delete(): Promise<unknown>;
}

/** Builds the panel's content for a guild; `null` means its player is gone. */
export type RenderPanel = (guildId: string, snapshot: PlayerSnapshot | null) => BaseMessageOptions;

interface Panel {
	readonly message: PanelMessage;
	/** What it shows, to skip edits that would change nothing. */
	shown: string;
	timer: ReturnType<typeof setTimeout> | undefined;
}

/** What the panel shows of a snapshot. Positions change all the time and are not shown. */
function panelKey(snapshot: PlayerSnapshot | null): string {
	return JSON.stringify(
		snapshot === null ? null : { ...snapshot, positionMs: 0, positionUpdatedAt: 0 }
	);
}

export class NowPlayingPanels {
	readonly #panels = new Map<string, Panel>();
	readonly #players = new Map<string, GuildPlayer>();

	constructor(
		registry: PlayerRegistry,
		private readonly render: RenderPanel,
		private readonly log: Logger
	) {
		registry.onCreate((player) => {
			this.#watch(player);
		});
	}

	/** The panel content for the guild's current state, to send a new panel with. */
	content(guildId: string): BaseMessageOptions {
		return this.render(guildId, this.#snapshot(guildId));
	}

	/**
	 * Makes `message` the guild's panel and brings it up to date. The previous panel, if any,
	 * loses its buttons, so only one message controls the player.
	 */
	async adopt(guildId: string, message: PanelMessage): Promise<void> {
		const previous = this.#panels.get(guildId);
		if (previous?.message.id === message.id) {
			await this.refresh(guildId);
			return;
		}
		if (previous !== undefined) await this.#remove(guildId, previous);
		const panel: Panel = { message, shown: '', timer: undefined };
		this.#panels.set(guildId, panel);
		await this.#show(guildId, panel, this.#snapshot(guildId));
	}

	/** Whether `messageId` is the guild's current panel. */
	isPanel(guildId: string, messageId: string): boolean {
		return this.#panels.get(guildId)?.message.id === messageId;
	}

	/** Edits the panel now, without waiting for the delay. */
	async refresh(guildId: string): Promise<void> {
		const panel = this.#panels.get(guildId);
		if (panel === undefined) return;
		clearTimeout(panel.timer);
		panel.timer = undefined;
		await this.#show(guildId, panel, this.#snapshot(guildId));
	}

	#snapshot(guildId: string): PlayerSnapshot | null {
		return this.#players.get(guildId)?.snapshot() ?? null;
	}

	#watch(player: GuildPlayer): void {
		const { guildId } = player;
		this.#players.set(guildId, player);
		player.subscribe((event) => {
			if (event.kind === 'stateChanged') this.#schedule(guildId);
			if (event.kind === 'destroyed') void this.#end(guildId, player);
		});
	}

	#schedule(guildId: string): void {
		const panel = this.#panels.get(guildId);
		if (panel === undefined || panel.timer !== undefined) return;
		panel.timer = setTimeout(() => {
			panel.timer = undefined;
			void this.#show(guildId, panel, this.#snapshot(guildId));
		}, PANEL_EDIT_DELAY_MS);
	}

	/** The player is gone, and so is its panel. */
	async #end(guildId: string, player: GuildPlayer): Promise<void> {
		// A new player for the guild may already be registered; it keeps its own state.
		if (this.#players.get(guildId) === player) this.#players.delete(guildId);
		const panel = this.#panels.get(guildId);
		if (panel !== undefined) await this.#remove(guildId, panel);
	}

	/** Shows the state on the panel, or deletes the panel when nothing is loaded. */
	async #show(guildId: string, panel: Panel, snapshot: PlayerSnapshot | null): Promise<void> {
		if ((snapshot?.current ?? null) === null) {
			await this.#remove(guildId, panel);
			return;
		}
		const key = panelKey(snapshot);
		if (key === panel.shown) return;
		panel.shown = key;
		await this.#edit(guildId, panel, this.render(guildId, snapshot));
	}

	/** Forgets a panel and deletes its message. */
	async #remove(guildId: string, panel: Panel): Promise<void> {
		clearTimeout(panel.timer);
		panel.timer = undefined;
		if (this.#panels.get(guildId) === panel) this.#panels.delete(guildId);
		try {
			await panel.message.delete();
		} catch (error) {
			// Already deleted by someone, or the bot lost access: there is nothing left to clean.
			this.log.warn('could not delete the now-playing panel', { guildId, error });
		}
	}

	/** Edits a panel. One that cannot be edited (deleted, no access) is forgotten. */
	async #edit(guildId: string, panel: Panel, content: BaseMessageOptions): Promise<void> {
		try {
			await panel.message.edit(content);
		} catch (error) {
			this.log.warn('could not edit the now-playing panel', { guildId, error });
			if (this.#panels.get(guildId) === panel) this.#panels.delete(guildId);
		}
	}
}
