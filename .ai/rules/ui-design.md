# UI design

The web app is a Spotify-like music player: modern, minimalist and focused on the content (covers, titles, the queue).

## Design tokens

- Colors, radii, shadows, fonts and transitions are defined once as Tailwind v4 theme tokens (`@theme` in `src/routes/layout.css`). Components use those tokens only.
- No hardcoded colors, sizes or arbitrary values (`bg-[#1db954]`, `w-[317px]`) in components. If a value is missing, add a token.
- Dark theme first. Use a neutral palette with one accent color, used sparingly for the active and primary states.
- Color themes (`#lib/theme/themes.ts`) set the `--theme-*` variables under `[data-theme='<name>']` in `layout.css`; the color tokens read them (`@theme inline`). A new theme defines every variable, and keeps AA contrast. The choice is kept in the `theme` cookie, so the server renders `<html data-theme>` with it (no flash on load). The default is `black`.

## Layout

- Fixed app shell: sidebar (servers and library, with the profile at the bottom: it opens a menu with the language, the theme, the app's version (from `package.json`, set by Vite as `__APP_VERSION__`), the Discord commands, the person's own stats, the admin panel for the bot's admins, and signing out, except inside the Discord Activity), main area (current view, with the server header and search pinned at the top; the header's chart button opens the server's stats and its "?" the Discord commands), bottom player bar (now playing and controls). The shell fills the viewport and each column scrolls on its own, without chaining into the others.
- Short-lived messages, such as someone else adding songs, are toasts (`ui/ToastStack.svelte`) above the player bar. Errors stay as `Alert`s in the page.
- The page's `theme-color` follows the theme (the sidebar color), so the browser bar and the installed app match it.
- Mobile first and responsive. On small screens the sidebar collapses, a top header shows the same profile menu (or the language selector when signed out), and the player bar stays visible.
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
