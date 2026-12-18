# UI design

The web app is a Spotify-like music player: modern, minimalist and focused on the content (covers, titles, the queue).

## Design tokens

- Colors, radii, shadows, fonts and transitions are defined once as Tailwind v4 theme tokens (`@theme` in `src/routes/layout.css`). Components use those tokens only.
- No hardcoded colors, sizes or arbitrary values (`bg-[#1db954]`, `w-[317px]`) in components. If a value is missing, add a token.
- Dark theme first. Use a neutral palette with one accent color, used sparingly for the active and primary states.
- Color themes (`#lib/theme/themes.ts`) set the `--theme-*` variables under `[data-theme='<name>']` in `layout.css`; the color tokens read them (`@theme inline`). A new theme defines every variable, and keeps AA contrast. The choice is kept in the `theme` cookie, so the server renders `<html data-theme>` with it (no flash on load). The default is `black`.

## Layout

- Fixed app shell: sidebar (servers, except inside the Discord Activity, which opens its own server directly, and library, with the profile at the bottom: it opens a menu with the language, the theme, the app's version (from `package.json`, set by Vite as `__APP_VERSION__`), the Discord commands, the person's own stats, the admin panel for the bot's admins, and signing out, except inside the Discord Activity), main area (current view, with the server header and search pinned at the top; the header's chart button opens the server's stats and its "?" the Discord commands), bottom player bar (the song, with its like button and options menu; the playback controls (with stop, which empties the queue, between next and repeat) and progress; lyrics and the queue, each a page of its own that the same button closes, the volume and one "sound and playback" menu with autoplay, the equalizer, effects, the sleep timer and stop, which empties the queue). Keep the bar to what is used while listening: settings changed once in a while go in that menu, whose button turns accent while one of them is on (`hasSettingsOn`). The shell fills the viewport and each column scrolls on its own, without chaining into the others.
- A wait for an answer that is not immediate shows the loading wave (`ui/LoadingWave.svelte`, in the accent color; with text, `ui/LoadingNote.svelte`, which also announces it to screen readers): in the button or field where the action started, or in place of the content that is loading. Never a spinner or another loader; the equalizer bars (`PlayingBars`) mean music is playing, never loading.
- Short-lived messages, such as someone else adding songs, are toasts (`ui/ToastStack.svelte`) above the player bar. Errors stay as `Alert`s in the page.
- The page's `theme-color` follows the theme (the sidebar color), so the browser bar and the installed app match it.
- Mobile first and responsive. On small screens the sidebar collapses, a top header shows the same profile menu (or the language selector when signed out), and the player bar stays visible.
- Content lays out by the room its column has, not by the window: the sidebar (from `lg`) and the queue column (from `xl`) take part of the window, so the middle gets narrower as the window grows past them. The shell's content column, a guild's middle column and its queue column are size containers (`@container`); grids, rows and cards inside them use container variants (`@xl:`, `@2xl:`, `@4xl:`...), never `sm:`/`md:`/`lg:`/`xl:`. Window variants are only for the shell itself (which columns exist, page padding, the player bar's layout) and for type sizes.
- What appears on hover (a row's or a card's buttons) hides only with a mouse (`pointer-fine:`), so touch screens of any size, tablets included, always show it.
- Floating panels are never wider than the screen (`max-w-screen-inset`), and toasts dock above the player bar instead of at a fixed distance from the bottom.
- Generous spacing, clear hierarchy, few font sizes. Avoid borders and decoration when spacing is enough.

## Styling

- Style with Tailwind utility classes. Use a `<style>` block only when Tailwind cannot express it.
- When a group of classes repeats, it becomes a component, not an `@apply` class.
- Icons come from a single icon set, rendered through one `Icon` component.

## Accessibility

- All controls are reachable and usable with the keyboard, with a visible focus state.
- Icon-only buttons have an `aria-label` (translated).
- Text contrast meets WCAG AA.
- Respect `prefers-reduced-motion`.
- Use semantic elements (`button`, `nav`, `main`, `ol` for the queue) before ARIA.
