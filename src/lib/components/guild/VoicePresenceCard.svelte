<script lang="ts">
	import { resolve } from '$app/paths';
	import GuildActivityStatus from './GuildActivityStatus.svelte';
	import Artwork from '#lib/components/ui/Artwork.svelte';
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { HomeGuild } from '#lib/types/home.ts';
	import type { VoicePresence } from '#lib/types/user.ts';

	interface Props {
		presence: VoicePresence<HomeGuild>;
	}

	let { presence }: Props = $props();
	const locale = getLocale();
	const { guild } = $derived(presence);
</script>

<!-- A shortcut to the server whose voice channel the user is in right now: the cover of what
     plays there (or the server's icon), and a button to open its player. -->
<section
	aria-label={locale.t('web.presence.title')}
	class="flex flex-col gap-4 rounded-card bg-surface/60 p-4 sm:p-5 @xl:flex-row @xl:items-center"
>
	<div class="flex min-w-0 flex-1 items-center gap-4">
		{#if guild.activity.kind === 'silent'}
			<Avatar
				src={guild.iconUrl}
				alt={guild.iconUrl === null ? locale.t('web.guilds.noIcon') : guild.name}
				fallback={guild.name.charAt(0)}
				size="lg"
				shape="rounded"
			/>
		{:else}
			<Artwork src={guild.activity.artworkUrl} alt={guild.activity.title} size="md" />
		{/if}
		<div class="flex min-w-0 flex-col gap-1">
			<p class="text-xs font-semibold tracking-widest text-text-muted uppercase">
				{locale.t('web.presence.title')}
			</p>
			<p class="truncate text-lg font-bold">{guild.name}</p>
			<p class="flex min-w-0 items-center gap-1.5 text-sm text-text-muted">
				<Icon name="volume" size="sm" />
				<span class="truncate">{presence.channelName}</span>
			</p>
			<GuildActivityStatus activity={guild.activity} />
		</div>
	</div>
	<Button href={resolve('/guilds/[guildId=snowflake]', { guildId: guild.id })}>
		{locale.t('web.presence.open')}
	</Button>
</section>
