import type { AuthService } from './auth/auth-service.ts';
import type { Bot } from './bot/bot.ts';
import type { TrackCatalog } from './catalog/track-catalog.ts';
import type { TrackStore } from './db/track-store.ts';
import type { HistoryRecorder } from './history/history-recorder.ts';
import type { HistoryRepository } from './history/history-repository.ts';
import type { PlayStats } from './history/play-stats.ts';
import type { DatabaseSync } from 'node:sqlite';
import type { NodeDirectory } from './lavalink/node-directory.ts';
import type { FavoritesRepository } from './library/favorites-repository.ts';
import type { PlaylistRepository } from './library/playlist-repository.ts';
import type { Lifecycle } from './lifecycle.ts';
import type { GuildSettingsRepository } from './settings/guild-settings-repository.ts';
import type { PlayerRegistry } from './player/player-registry.ts';
import type { GuildEventHub } from './realtime/guild-event-hub.ts';
import type { LyricsService } from './lyrics/lyrics-service.ts';

/** Every process-wide singleton, by key. Add an entry here for each new one. */
interface Singletons {
	lifecycle: Lifecycle;
	nodeDirectory: NodeDirectory;
	players: PlayerRegistry;
	bot: Bot;
	auth: AuthService;
	guildEvents: GuildEventHub;
	database: DatabaseSync;
	trackStore: TrackStore;
	history: HistoryRepository;
	playStats: PlayStats;
	historyRecorder: HistoryRecorder;
	trackCatalog: TrackCatalog;
	favorites: FavoritesRepository;
	playlists: PlaylistRepository;
	guildSettings: GuildSettingsRepository;
	lyrics: LyricsService;
	/** The app startup, so it runs once even if the init hook runs again. */
	startup: Promise<void>;
}

declare global {
	var __cordifySingletons: Partial<Singletons> | undefined;
}

/**
 * Returns the singleton stored under `key`, creating it on first use.
 * Instances live on `globalThis`, so Vite HMR re-running a module in dev reuses them
 * instead of creating duplicates (a second Discord client, duplicated signal listeners...).
 */
export function singleton<K extends keyof Singletons>(
	key: K,
	create: () => Singletons[K]
): Singletons[K] {
	const store = (globalThis.__cordifySingletons ??= {});
	return (store[key] ??= create());
}
