<script lang="ts">
	import { resolve } from '$app/paths';
	import GuildNavItem from './GuildNavItem.svelte';
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { GuildSummary } from '#lib/types/user.ts';

	interface Props {
		guilds: readonly GuildSummary[];
		/** Guild of the open page, highlighted in the list. */
		activeId: string | undefined;
		/** Icons only, in a grid, to leave room for the library below. */
		compact?: boolean;
	}

	let { guilds, activeId, compact = false }: Props = $props();
	const locale = getLocale();
</script>

<nav aria-label={locale.t('web.guilds.title')} class="flex min-h-0 flex-col gap-2">
	<h2 class="px-3 text-xs font-semibold tracking-widest text-text-muted uppercase">
		{locale.t('web.guilds.title')}
	</h2>
	{#if guilds.length === 0}
		<p class="px-3 text-sm text-text-muted">{locale.t('web.guilds.empty')}</p>
	{/if}
	<ul class={compact ? 'flex flex-wrap gap-2 px-3' : 'flex flex-col gap-1 overflow-y-auto'}>
		{#each guilds as guild (guild.id)}
			<li>
				<GuildNavItem
					href={resolve('/guilds/[guildId=snowflake]', { guildId: guild.id })}
					name={guild.name}
					isActive={guild.id === activeId}
					{compact}
				>
					{#snippet avatar()}
						<Avatar
							src={guild.iconUrl}
							alt={guild.iconUrl === null ? locale.t('web.guilds.noIcon') : guild.name}
							fallback={guild.name.charAt(0)}
							shape="rounded"
						/>
					{/snippet}
				</GuildNavItem>
			</li>
		{/each}
		<!-- Last, an entry that adds the bot to another server. -->
		<li>
			<GuildNavItem
				href={resolve('/invite')}
				name={locale.t('web.guilds.invite')}
				{compact}
				opensInNewTab
			>
				{#snippet avatar()}
					<Avatar icon="plus" shape="rounded" />
				{/snippet}
			</GuildNavItem>
		</li>
	</ul>
</nav>
