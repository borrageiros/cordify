<script lang="ts">
	import { resolve } from '$app/paths';
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { GuildSummary } from '#lib/types/user.ts';

	interface Props {
		guild: GuildSummary;
	}

	let { guild }: Props = $props();
	const locale = getLocale();
</script>

<a
	href={resolve('/guilds/[guildId=snowflake]', { guildId: guild.id })}
	class="flex items-center gap-4 rounded-card bg-surface p-4 transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-accent lg:flex-col lg:items-start lg:p-5"
>
	<Avatar
		src={guild.iconUrl}
		alt={guild.iconUrl === null ? locale.t('web.guilds.noIcon') : guild.name}
		fallback={guild.name.charAt(0)}
		size="lg"
		shape="rounded"
	/>
	<span class="truncate font-semibold">{guild.name}</span>
</a>
