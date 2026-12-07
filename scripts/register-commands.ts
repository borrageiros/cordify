/**
 * Registers the slash commands with Discord. Run it after changing a command definition:
 * `bun run commands:register`. With `DISCORD_DEV_GUILD_ID` set, commands are registered in that
 * server only, which is instant; otherwise globally.
 *
 * Runs outside SvelteKit, so it reads the environment itself (Bun loads `.env`).
 */
import { REST, Routes } from 'discord.js';
import { z } from 'zod';
import { commandsJson } from '#lib/server/bot/commands/definitions.ts';

const env = z
	.object({
		DISCORD_TOKEN: z.string().min(1),
		DISCORD_CLIENT_ID: z.string().regex(/^\d+$/),
		DISCORD_DEV_GUILD_ID: z
			.string()
			.regex(/^\d*$/)
			.optional()
			.transform((value) => (value === '' ? undefined : value))
	})
	.parse(process.env);

const rest = new REST().setToken(env.DISCORD_TOKEN);
const route =
	env.DISCORD_DEV_GUILD_ID === undefined
		? Routes.applicationCommands(env.DISCORD_CLIENT_ID)
		: Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, env.DISCORD_DEV_GUILD_ID);

const commands = commandsJson();
await rest.put(route, { body: commands });

const scope =
	env.DISCORD_DEV_GUILD_ID === undefined ? 'globally' : `in guild ${env.DISCORD_DEV_GUILD_ID}`;
process.stdout.write(`Registered ${String(commands.length)} commands ${scope}.\n`);
