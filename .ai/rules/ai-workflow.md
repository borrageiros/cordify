# AI workflow

## Scope

- Do exactly what was asked. No extra features, speculative abstractions, or unrelated refactors.
- If something nearby is wrong, mention it instead of fixing it silently.
- For large changes, unclear requirements or design decisions, propose a short plan and wait for approval before writing code.
- Never guess an API. Check the installed package or its docs: this project uses SvelteKit 3, Svelte 5, Zod 4 and Vitest 5, which differ from older versions.

## Dependencies

- Ask before adding, removing or upgrading any dependency. Explain why it is needed.
- Use `bun` for everything (`bun add`, `bun run`). Never use npm, pnpm or yarn.
- Never edit generated files: `.svelte-kit/`, `bun.lock`, `node_modules/`.

## Keeping docs in sync

When a decision changes, update `README.md`, the affected rule in `.ai/rules/` and, if needed, the index in `CLAUDE.md`, in the same task.

## Git

- Never run `git commit`, `git push` or any history-changing command. The user makes every commit.
- At the end of every task that changes files, propose a commit message using Conventional Commits:
  `type(scope): summary` with type in `feat | fix | refactor | perf | test | docs | style | chore | build | ci`.
  Summary in English, imperative mood, lowercase, no trailing period. Add a body only when the reason is not obvious.

## Definition of done

1. `bun run check`, `bun run lint` and `bun run test` pass with no errors or warnings.
2. New logic has tests (see `testing.md`).
3. New exported code is documented (see `code-quality.md`).
4. Every user-facing string goes through i18n (see `i18n.md`).
5. A commit message is proposed.
