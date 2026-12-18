<script lang="ts">
	import { resolve } from '$app/paths';
	import GuildCard from './GuildCard.svelte';
	import GuildTile from './GuildTile.svelte';
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { HomeGuild } from '#lib/types/home.ts';

	interface Props {
		guilds: readonly HomeGuild[];
	}

	let { guilds }: Props = $props();
	const locale = getLocale();
</script>

<section class="flex flex-col gap-4 py-8">
	<h2 class="text-xl font-bold tracking-tight">{locale.t('web.guilds.title')}</h2>
	{#if guilds.length === 0}
		<div class="flex flex-col items-start gap-4 rounded-card bg-surface p-6">
			<p class="max-w-md text-text-muted">{locale.t('web.welcome.empty')}</p>
			<Button href={resolve('/invite')} opensInNewTab>
				<Icon name="plus" size="sm" />
				{locale.t('web.welcome.invite')}
			</Button>
		</div>
	{:else}
		<ul class="grid grid-cols-2 gap-4 @xl:grid-cols-3 @2xl:grid-cols-4 @4xl:grid-cols-5">
			{#each guilds as guild (guild.id)}
				<li><GuildCard {guild} /></li>
			{/each}
			<!-- Last, a tile that adds the bot to another server. -->
			<li>
				<GuildTile href={resolve('/invite')} name={locale.t('web.guilds.invite')} opensInNewTab>
					{#snippet cover()}
						<Avatar icon="plus" size="fill" shape="rounded" />
					{/snippet}
				</GuildTile>
			</li>
		</ul>
	{/if}
</section>
