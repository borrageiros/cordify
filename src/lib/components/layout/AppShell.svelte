<script lang="ts">
	import type { Snippet } from 'svelte';
	import AppHeader from './AppHeader.svelte';
	import Sidebar from './Sidebar.svelte';
	import CommandsHelp from '#lib/components/help/CommandsHelp.svelte';
	import type { GuildSummary, SessionUser } from '#lib/types/user.ts';

	interface Props {
		user: SessionUser | null;
		/** Shows the admin panel in the profile menu. */
		isAdmin: boolean;
		/** `null` when signed out: the shell then has no sidebar. */
		guilds: readonly GuildSummary[] | null;
		activeGuildId: string | undefined;
		children: Snippet;
	}

	let { user, isAdmin, guilds, activeGuildId, children }: Props = $props();
</script>

<!-- Fixed to the viewport: every column scrolls on its own, only where the pointer is. -->
<div class="flex h-dvh overflow-hidden">
	{#if guilds !== null && user !== null}
		<Sidebar {user} {isAdmin} {guilds} {activeGuildId} />
	{/if}
	<div class="flex min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 sm:px-6">
		<AppHeader {user} {isAdmin} hasSidebar={guilds !== null} />
		<main class="flex min-h-0 flex-1 flex-col">
			{@render children()}
		</main>
	</div>
</div>

<!-- Opened from the profile menu and from a server's header, so only for signed-in users. -->
{#if user !== null}
	<CommandsHelp />
{/if}
