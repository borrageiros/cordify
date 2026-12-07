# Svelte and SvelteKit

This project uses Svelte 5 (runes mode is forced) and SvelteKit 3. Do not use Svelte 4 patterns.

## Components

- The UI is built from components. Pages (`+page.svelte`) compose components and hold no markup that could be reused.
- Reuse is mandatory. Before creating a component, check `#lib/components/`. If a similar one exists, extend it with a prop or a snippet instead of copying it.
- Markup or styling that appears twice becomes a component.
- Generic, app-agnostic pieces go in `components/ui/`. Feature pieces go in `components/<feature>/`.
- A component does one thing. Split it when it grows past roughly 150 lines or mixes unrelated concerns.
- Components receive data through props and report actions through callback props (`onskip`, `onselect`). They do not fetch data or call the server themselves, unless that is their only job.

## Runes

- Props: `let { title, onclose }: Props = $props();` with a named `interface Props` above it. Document non-obvious props.
- `$state` for local state. `$derived` for anything computable from other state. Never sync state with `$effect`.
- `$effect` only for side effects that touch the outside world (DOM APIs, subscriptions, timers). Always return a cleanup function when needed.
- Use `$bindable` only when two-way binding is really the clearest option.
- Use snippets (`{#snippet}`, `{@render}`) instead of slots.
- Forbidden: `export let`, `$:`, `on:event` (use `onclick`), `<slot>`, `createEventDispatcher`, and `svelte/store` in new code.

## Shared state

- Shared client state lives in `.svelte.ts` modules as classes with `$state` fields, exposed through context (`createContext`, or `setContext`/`getContext` with a typed key).
- Never keep user- or guild-specific state in module-level variables on the server: they are shared between all requests.

## Data flow (SvelteKit)

- Reading data: `+page.server.ts` / `+layout.server.ts` `load` functions, typed with the generated `./$types`.
- Mutations from the UI: form actions or `+server.ts` endpoints. Every one validates its input with zod and goes through `access/` and `player/`.
- Live updates: the SSE stream. Do not poll.
- Use `error()` and `redirect()` from `@sveltejs/kit` for HTTP outcomes. SvelteKit 3 refuses external redirects unless allowed: pass `{ external: [origin] }` with the exact origins, never `external: true`.
- Internal links go through `resolve()` from `$app/paths` (enforced by ESLint). Components that take a link prop type it as `ResolvedPathname`.
- Translate in components with `getLocale().t(...)`: the locale state comes from context, set in the root layout.

## Templates

- `{#each}` blocks always have a key.
- `<button>` always has an explicit `type`.
- `{@html}` is forbidden.
