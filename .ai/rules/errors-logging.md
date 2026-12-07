# Errors and logging

## Errors

- Domain errors are classes that extend a base `AppError` in `#lib/server/errors.ts`. Each one has a stable `code` (for example `NOT_IN_VOICE_CHANNEL`, `NO_NODE_AVAILABLE`, `TRACK_NOT_FOUND`) that maps to an i18n key.
- Throw only `Error` instances. Never throw strings or plain objects.
- Catch an error only where you can handle it: recover, retry, fall back, or translate it for the user. Otherwise let it propagate.
- Never swallow errors. An empty `catch` is forbidden. A catch that intentionally ignores an error logs it and explains why.
- When rethrowing, keep the original: `new XError('...', { cause })`.
- Expected failures (no results, user not in a channel) are domain errors and are shown to the user. Unexpected ones are logged with their stack and the user gets a generic message.

## Showing errors to users

- Discord: an ephemeral reply with the translated message for the error `code`.
- Web: the endpoint or action returns the `code`, and the UI shows the translated message. Never send stack traces or internal messages to the client.

## Logging

- Use the logger from `#lib/server/logger.ts`. `console` is forbidden (ESLint enforces it). Only the logger implementation may use it.
- Levels: `debug` (dev details), `info` (lifecycle: startup, node switched, bot joined/left), `warn` (recoverable problem: node down, fallback used), `error` (unexpected failure).
- Pass structured context, not interpolated strings: `logger.warn('node unreachable', { nodeId, guildId })`.
- Never log secrets, tokens, cookies or full OAuth responses.
- Client code reports unexpected errors through SvelteKit's `handleError` hook, not `console`.
