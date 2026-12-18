<script lang="ts">
	import Brand from './Brand.svelte';
	import { page } from '$app/state';
	import UserMenu from '#lib/components/auth/UserMenu.svelte';
	import GuildNav from '#lib/components/guild/GuildNav.svelte';
	import LibraryNav from '#lib/components/library/LibraryNav.svelte';
	import { getLibrary } from '#lib/components/library/library-state.svelte.ts';
	import type { GuildSummary, SessionUser } from '#lib/types/user.ts';

	interface Props {
		user: SessionUser;
		/** Shows the admin panel in the profile menu. */
		isAdmin: boolean;
		guilds: readonly GuildSummary[];
		/** Shows the servers. Off in an Activity, which is tied to one server. */
		listsGuilds: boolean;
		activeGuildId: string | undefined;
	}

	let { user, isAdmin, guilds, listsGuilds, activeGuildId }: Props = $props();
	const library = getLibrary();
</script>

<!-- Desktop only: on small screens the home page lists the servers, a page the library, and the
     header the language and the account. -->
<aside class="hidden h-full w-64 shrink-0 flex-col gap-6 bg-sidebar px-3 pt-5 lg:flex">
	<div class="px-3"><Brand /></div>
	<div class="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto overscroll-contain">
		{#if listsGuilds}
			<GuildNav {guilds} activeId={activeGuildId} compact={library.view !== null} />
		{/if}
		{#if library.view !== null && library.guildId !== null}
			<LibraryNav guildId={library.guildId} view={library.view} currentPath={page.url.pathname} />
		{/if}
	</div>
	<!-- As tall as the player bar, so both top borders read as one line. -->
	<div class="-mx-3 flex h-dock shrink-0 items-center border-t border-border px-3">
		<UserMenu {user} {isAdmin} placement="up" />
	</div>
</aside>
