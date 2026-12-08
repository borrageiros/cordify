<script lang="ts">
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { StatsGuild } from '#lib/types/stats.ts';

	interface Props {
		guild: Pick<StatsGuild, 'id' | 'name' | 'iconUrl'>;
		/** Shows the server's id under its name, for the admins. */
		showId?: boolean;
	}

	let { guild, showId = false }: Props = $props();
	const locale = getLocale();
	const name = $derived(guild.name ?? locale.t('web.stats.leftGuild'));
</script>

<!-- A server's icon and name; for one the bot left, only the id is known. -->
<span class="flex min-w-0 items-center gap-2">
	<Avatar
		src={guild.iconUrl}
		alt={guild.iconUrl === null ? locale.t('web.guilds.noIcon') : name}
		fallback={name.charAt(0)}
		shape="rounded"
	/>
	<span class="flex min-w-0 flex-col">
		<span class="truncate font-medium">{name}</span>
		{#if showId}
			<span class="truncate font-mono text-xs text-text-muted">{guild.id}</span>
		{/if}
	</span>
</span>
