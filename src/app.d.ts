// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { Session } from '#lib/server/auth/session-store.ts';
import type { Theme } from '#lib/theme/themes.ts';
import type { LibraryView } from '#lib/types/library.ts';

declare global {
	/** Cordify's version from `package.json`, set by Vite at build time. */
	const __APP_VERSION__: string;

	namespace App {
		interface Locals {
			/** The signed-in user's session, or `null` for visitors. */
			session: Session | null;
			/** Raw session token from the cookie, needed to log out. */
			sessionToken: string | null;
			/** The color theme from its cookie, or the default one. */
			theme: Theme;
		}

		interface PageData {
			/** Set on a guild's pages, so the shell's sidebar can show the library there. */
			library?: LibraryView;
		}
	}
}

export {};
