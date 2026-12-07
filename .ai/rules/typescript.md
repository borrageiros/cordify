# TypeScript

Strictness is enforced by `tsconfig.json` and ESLint (`strictTypeChecked`). Never weaken them. No `// @ts-ignore`, `// @ts-expect-error` or `eslint-disable` without a comment explaining why.

## Types

- No `any`. Use `unknown` and narrow it.
- No `as` casts, except `as const`. Narrow with type guards or zod instead. The only exception is a third-party type that does not match its runtime behavior: isolate the cast in one function, with a comment explaining it (see `lavalink/voice-packets.ts`).
- No non-null assertions (`!`). Handle the `undefined` case.
- No `enum`. Use string literal unions, or an `as const` object plus a derived type:
  ```ts
  export const LOOP_MODES = ['off', 'track', 'queue'] as const;
  export type LoopMode = (typeof LOOP_MODES)[number];
  ```
- `interface` for object shapes, `type` for unions, mapped types and aliases.
- Model states as discriminated unions with a `kind` field, never as bags of optional fields:
  ```ts
  type PlayerState =
  	| { kind: 'idle' }
  	| { kind: 'playing'; track: Track; positionMs: number }
  	| { kind: 'paused'; track: Track; positionMs: number };
  ```
- Switches over unions must be exhaustive. The lint rule enforces it; add `default: { const _exhaustive: never = value; }` when a default branch is needed.
- Exported functions declare their return type.
- Use `readonly` and `ReadonlyArray` for data that is not meant to be mutated.
- Name units in identifiers when they are not obvious: `durationMs`, `volumePercent`.

## External data

Anything coming from outside the process is `unknown` until validated with zod: HTTP request bodies and params, Lavalink node lists, Lavalink responses, OAuth responses, `localStorage`, SSE payloads on the client.

- Schemas live next to the code that owns the data. Shared ones go in `#lib/types/`.
- Name the schema `xSchema` and derive the type with `z.infer`: `export type Track = z.infer<typeof trackSchema>;`. Never write the type by hand as well.
- Use `safeParse` at boundaries and turn failures into a typed error.

## Naming

| Kind                       | Convention                       | Example                    |
| -------------------------- | -------------------------------- | -------------------------- |
| Files                      | kebab-case                       | `node-selector.ts`         |
| Svelte components          | PascalCase                       | `QueueItem.svelte`         |
| Variables, functions       | camelCase                        | `selectNode`               |
| Types, interfaces, classes | PascalCase                       | `GuildPlayer`              |
| Module-level constants     | UPPER_SNAKE_CASE                 | `NODE_REFRESH_INTERVAL_MS` |
| Booleans                   | `is`/`has`/`can`/`should` prefix | `isPlaying`                |
| Zod schemas                | camelCase + `Schema`             | `trackSchema`              |

## Modules

- Named exports only. Default exports only where the framework needs them (Svelte components, config files).
- Use `import type` for type-only imports.
- Local imports always include the file extension: `#lib/server/logger.ts`, `./queue.ts`. `#lib` is a Node subpath import (`package.json` `imports`), and those never add extensions.
- No barrel files (`index.ts` re-exports) inside `lib/server/`. Import from the concrete module.

## Async

- Never leave a promise floating. `await` it, return it, or handle it explicitly with `.catch()`.
- Prefer `async`/`await` over `.then()` chains.
- Run independent work with `Promise.all`, or `Promise.allSettled` when partial failure is acceptable.
- Every network call has a timeout (`AbortSignal.timeout`).
