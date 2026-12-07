# Code quality

## Language

All code, identifiers, comments, docs, logs and commit messages are in English. User-facing text is the only exception: it lives in i18n dictionaries.

## No repetition

- Before writing something, search for an existing function, component, type or schema that already does it, and reuse or extend it.
- If the same logic appears twice, extract it. Do not wait for a third copy.
- Keep a single source of truth for every piece of data and every type: derive, never duplicate (for example `z.infer`, `keyof typeof`, `ReturnType`).

## Size and responsibility

- One responsibility per file and per function. If a name needs "and", split it.
- Prefer small, pure functions. Keep side effects at the edges.
- Split a file when it gets hard to read at a glance (around 200 lines). Split a function when it does more than one thing (around 40 lines).
- Use early returns instead of nested conditionals.
- No magic numbers or strings: use named constants.

## Documentation

- Every exported function, class, type, constant and component has a JSDoc block.
- Say what it does and why. Mention side effects, thrown errors and non-obvious constraints.
- Do not restate what the name and the types already say. No `@param x - the x`. Use `@param` only when a parameter needs explanation.
- A module whose role is not obvious from its path starts with a one-paragraph file comment.

```ts
/**
 * Picks the healthiest node that supports the requested source.
 * Falls back to the next preferred source when no node supports it.
 * @throws {NoNodeAvailableError} when every node is offline.
 */
export function selectNode(nodes: readonly LavalinkNode[], source: TrackSource): LavalinkNode {
```

## Comments

- Comment only the "why": intent, workarounds, non-obvious decisions, external constraints.
- Never comment the "what" when the code already says it. If code needs a comment to be understood, first try better names or a smaller function.
- No commented-out code. No `TODO` without a clear description of what is missing.
