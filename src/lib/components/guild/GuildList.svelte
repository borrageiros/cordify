<script lang="ts">
	import GuildCard from './GuildCard.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { GuildSummary } from '#lib/types/user.ts';

	interface Props {
		guilds: readonly GuildSummary[];
	}

	let { guilds }: Props = $props();
	const locale = getLocale();
</script>

<section class="flex flex-col gap-4 py-8">
	<h1 class="text-2xl font-bold tracking-tight">{locale.t('web.guilds.title')}</h1>
	{#if guilds.length === 0}
		<p class="text-text-muted">{locale.t('web.guilds.empty')}</p>
	{:else}
		<ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
			{#each guilds as guild (guild.id)}
				<li><GuildCard {guild} /></li>
			{/each}
		</ul>
	{/if}
</section>
