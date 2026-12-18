import type { LayoutServerLoad } from './$types';
import { parseAcceptLanguage } from '#lib/i18n/accept-language.ts';
import { resolveLocale } from '#lib/i18n/locales.ts';
import { isAdmin } from '#lib/server/admin/admins.ts';
import { getAuth } from '#lib/server/auth/auth.ts';
import { sharedGuilds } from '#lib/server/auth/shared-guilds.ts';
import { getBot } from '#lib/server/bot/bots.ts';
import { botGuildSummaries } from '#lib/server/discord/guild-summaries.ts';

export const load: LayoutServerLoad = async ({ locals, request }) => ({
	user: locals.session?.user ?? null,
	/** Shows the admin panel in the profile menu. `/admin` checks it again on its own. */
	isAdmin: locals.session !== null && isAdmin(locals.session.user.id),
	/**
	 * Inside an Activity opened in a server: the only server the session reaches. The app then
	 * opens it directly and does not list servers.
	 */
	activityGuildId: locals.session?.activityGuildId ?? null,
	/** Servers shared by the user and the bot, for the sidebar and the home page. */
	guilds:
		locals.session === null
			? null
			: sharedGuilds(await getAuth().guildIds(locals.session), botGuildSummaries(getBot().client)),
	/** Locale for server rendering. The client may switch to the saved preference after hydration. */
	serverLocale: resolveLocale(
		undefined,
		parseAcceptLanguage(request.headers.get('accept-language'))
	),
	/** Theme the page was rendered in; seeds the client's theme state. */
	theme: locals.theme
});
