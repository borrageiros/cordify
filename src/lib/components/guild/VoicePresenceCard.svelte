<script lang="ts">
	import { resolve } from '$app/paths';
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { VoicePresence } from '#lib/types/user.ts';

	interface Props {
		presence: VoicePresence;
	}

	let { presence }: Props = $props();
	const locale = getLocale();
	const { guild } = $derived(presence);
</script>

<!-- A shortcut to the server whose voice channel the user is in right now. -->
<section class="flex flex-col gap-3 pt-8">
	<h2 class="text-sm font-semibold tracking-widest text-text-muted uppercase">
		{locale.t('web.presence.title')}
	</h2>
	<a
		href={resolve('/guilds/[guildId=snowflake]', { guildId: guild.id })}
		class="group flex items-center gap-4 rounded-card bg-surface p-4 ring-1 ring-accent/40 transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-accent"
	>
		<Avatar
			src={guild.iconUrl}
			alt={guild.iconUrl === null ? locale.t('web.guilds.noIcon') : guild.name}
			fallback={guild.name.charAt(0)}
			size="lg"
			shape="rounded"
		/>
		<span class="flex min-w-0 flex-1 flex-col gap-1">
			<span class="truncate font-semibold">{guild.name}</span>
			<span class="flex items-center gap-1.5 text-sm text-accent">
				<Icon name="volume" size="sm" />
				<span class="truncate">{presence.channelName}</span>
			</span>
		</span>
		<span class="shrink-0 text-sm font-semibold text-text-muted group-hover:text-text">
			{locale.t('web.presence.open')}
		</span>
	</a>
</section>
