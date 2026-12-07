# Testing

Vitest (`bun run test`, or `bun run test:watch`).

## What to test

- Required: domain and pure logic, such as queue operations, shuffle and loop, player state transitions, access rules, node selection and failover, source fallback order, node list parsing and validation, i18n key parity.
- Every bug fix comes with a test that reproduces the bug.
- Not required: trivial code, thin adapters with no logic, framework or library behavior.

## How

- Test files sit next to the code: `queue.ts` → `queue.test.ts`.
- Test behavior through the public API, not internals.
- External systems (Discord, Lavalink nodes, HTTP) are always mocked. Tests never touch the network.
- Use fake timers (`vi.useFakeTimers`) for anything time-based, such as refresh intervals and backoff.
- Tests are independent: no shared mutable state between them, and no dependence on order.
- Use descriptive names that state the expected behavior: `it('falls back to the next node when the active one disconnects')`.
- Build test data with small factory helpers instead of repeating large literals. Shared ones live in a `test-helpers.ts` next to the tests that use them; production code never imports it.
