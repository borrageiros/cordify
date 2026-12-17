/**
 * Registers the slash commands with Discord. Run it after changing a command definition:
 * `bun run commands:register`. With `DISCORD_DEV_GUILD_ID` set, commands are registered in that
 * server only, which is instant; otherwise globally. With `ACTIVITY_ENABLED`, a global
 * registration also sends the Activity's Entry Point command: Discord only accepts it as a
 * global command, and refuses a bulk overwrite that leaves it out once Activities are enabled.
 *
 * Runs outside SvelteKit, so it reads the environment itself (Bun loads `.env`).
 */
import { REST, Routes } from 'discord.js';
import { z } from 'zod';
import { commandsJson, entryPointCommandJson } from '#lib/server/bot/commands/definitions.ts';
import { envFlagSchema } from '#lib/server/env-flag.ts';

const env = z
	.object({
		DISCORD_TOKEN: z.string().min(1),
		DISCORD_CLIENT_ID: z.string().regex(/^\d+$/),
		DISCORD_DEV_GUILD_ID: z
			.string()
			.regex(/^\d*$/)
			.optional()
			.transform((value) => (value === '' ? undefined : value)),
		ACTIVITY_ENABLED: envFlagSchema
	})
	.parse(process.env);

const rest = new REST().setToken(env.DISCORD_TOKEN);
const guildId = env.DISCORD_DEV_GUILD_ID;
const route =
	guildId === undefined
		? Routes.applicationCommands(env.DISCORD_CLIENT_ID)
		: Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, guildId);

const sendsEntryPoint = guildId === undefined && env.ACTIVITY_ENABLED;
const commands = sendsEntryPoint ? [...commandsJson(), entryPointCommandJson()] : commandsJson();
await rest.put(route, { body: commands });

const scope = guildId === undefined ? 'globally' : `in guild ${guildId}`;
process.stdout.write(`Registered ${String(commands.length)} commands ${scope}.\n`);
