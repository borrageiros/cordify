/**
 * Per-guild settings that outlive the player, such as autoplay. Read on every player state
 * change, so values are cached in memory; this process is the only writer.
 */
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';

const autoplayRowSchema = z.object({ autoplay: z.number().int() });

export class GuildSettingsRepository {
	readonly #autoplay = new Map<string, boolean>();

	constructor(private readonly db: DatabaseSync) {}

	/** Off until a guild turns it on. */
	autoplay(guildId: string): boolean {
		const cached = this.#autoplay.get(guildId);
		if (cached !== undefined) return cached;
		const row = this.db
			.prepare('SELECT autoplay FROM guild_settings WHERE guild_id = ?')
			.get(guildId);
		const enabled = row !== undefined && autoplayRowSchema.parse(row).autoplay === 1;
		this.#autoplay.set(guildId, enabled);
		return enabled;
	}

	setAutoplay(guildId: string, enabled: boolean): void {
		this.db
			.prepare(
				`INSERT INTO guild_settings (guild_id, autoplay) VALUES (?, ?)
				 ON CONFLICT (guild_id) DO UPDATE SET autoplay = excluded.autoplay`
			)
			.run(guildId, enabled ? 1 : 0);
		this.#autoplay.set(guildId, enabled);
	}
}
