# Cordify

Discord music bot with a Spotify-like web player. Read [README.md](README.md) for the product context.

## Rules

Project rules live in [.ai/rules/](.ai/rules/). Follow them strictly. When a rule and existing code disagree, follow the rule and flag the inconsistency.

These rules apply to every task:

@.ai/rules/ai-workflow.md
@.ai/rules/code-quality.md
@.ai/rules/architecture.md

Read the matching rule before working on these files:

| Rule                                             | Read before working on                                      |
| ------------------------------------------------ | ----------------------------------------------------------- |
| [typescript.md](.ai/rules/typescript.md)         | Any `.ts` or `.svelte` file                                 |
| [errors-logging.md](.ai/rules/errors-logging.md) | Any source file that throws, catches or logs                |
| [testing.md](.ai/rules/testing.md)               | Any logic in `src/**/*.ts`, and every `*.test.ts`           |
| [svelte.md](.ai/rules/svelte.md)                 | `src/**/*.svelte`, `src/**/*.svelte.ts`, `src/routes/**`    |
| [ui-design.md](.ai/rules/ui-design.md)           | `src/**/*.svelte`, `src/**/*.css`                           |
| [i18n.md](.ai/rules/i18n.md)                     | Any user-facing text: UI, bot replies, error messages       |
| [discord-bot.md](.ai/rules/discord-bot.md)       | `src/lib/server/bot/**`                                     |
| [lavalink.md](.ai/rules/lavalink.md)             | `src/lib/server/lavalink/**`, `src/lib/server/player/**`    |
| [storage.md](.ai/rules/storage.md)               | `src/lib/server/db/**` and any code that reads or writes it |

## Commands

- `bun run dev`: start the dev server
- `bun run check`: type check (svelte-check)
- `bun run lint`: Prettier check + ESLint
- `bun run format`: format with Prettier
- `bun run test` / `bun run test:watch`: run Vitest

Before finishing any task, run `bun run check`, `bun run lint` and `bun run test`. All must pass with no errors or warnings.
