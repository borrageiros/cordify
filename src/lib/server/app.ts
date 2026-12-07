/**
 * App startup: database, node discovery, then the bot, with their shutdown tasks. Runs once per process:
 * Vite re-runs the `init` hook when `hooks.server.ts` changes in dev, and starting the Discord
 * client twice would hang waiting for a `ready` event that never comes again.
 */
import { getBot } from './bot/bots.ts';
import { getDatabase } from './db/db.ts';
import { startHistory } from './history/history.ts';
import { getNodeDirectory } from './lavalink/nodes.ts';
import { getLifecycle } from './lifecycle.ts';
import { logger } from './logger.ts';
import { getGuildEvents } from './realtime/events.ts';
import { singleton } from './singleton.ts';

async function start(): Promise<void> {
	const lifecycle = getLifecycle();

	// Opened first so it closes last, after the players that write to it are gone.
	const db = getDatabase();
	lifecycle.onShutdown('database', () => {
		db.close();
	});

	const nodes = getNodeDirectory();
	lifecycle.onShutdown('lavalink node directory', () => {
		nodes.stop();
	});
	await nodes.start();

	// Created before any player exists, so they watch all of them.
	getGuildEvents();
	startHistory();

	// Registered after the nodes so it stops first: players, Lavalink, then Discord.
	const bot = getBot();
	lifecycle.onShutdown('discord bot', () => bot.stop());
	await bot.start();

	logger.info('app started');
}

/** Starts the app, or returns the startup already in progress or done. */
export function startApp(): Promise<void> {
	return singleton('startup', start);
}
