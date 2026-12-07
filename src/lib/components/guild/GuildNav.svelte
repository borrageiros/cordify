<script lang="ts">
	import { resolve } from '$app/paths';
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
	{:else}
		<ul class={compact ? 'flex flex-wrap gap-2 px-3' : 'flex flex-col gap-1 overflow-y-auto'}>
			{#each guilds as guild (guild.id)}
				{@const active = guild.id === activeId}
				<li>
					<a
						href={resolve('/guilds/[guildId=snowflake]', { guildId: guild.id })}
						aria-current={active ? 'page' : undefined}
						aria-label={compact ? guild.name : undefined}
						title={compact ? guild.name : undefined}
						class={[
							'flex items-center gap-3 rounded-card text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent',
							compact ? 'p-0.5' : 'px-3 py-2',
							active
								? compact
									? 'outline-2 outline-accent'
									: 'bg-surface-hover text-text'
								: 'text-text-muted hover:bg-surface hover:text-text'
						].join(' ')}
					>
						<Avatar
							src={guild.iconUrl}
							alt={guild.iconUrl === null ? locale.t('web.guilds.noIcon') : guild.name}
							fallback={guild.name.charAt(0)}
							shape="rounded"
						/>
						{#if !compact}
							<span class="truncate font-medium">{guild.name}</span>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</nav>
