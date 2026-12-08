<script lang="ts">
	import { resolve } from '$app/paths';
	import GuildActivityStatus from './GuildActivityStatus.svelte';
	import GuildTile from './GuildTile.svelte';
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { HomeGuild } from '#lib/types/home.ts';

	interface Props {
		guild: HomeGuild;
	}

	let { guild }: Props = $props();
	const locale = getLocale();
</script>

<!-- A server's tile: its icon as the cover, and what plays there. -->
<GuildTile href={resolve('/guilds/[guildId=snowflake]', { guildId: guild.id })} name={guild.name}>
	{#snippet cover()}
		<Avatar
			src={guild.iconUrl}
			alt={guild.iconUrl === null ? locale.t('web.guilds.noIcon') : guild.name}
			fallback={guild.name.charAt(0)}
			size="fill"
			shape="rounded"
		/>
	{/snippet}
	<GuildActivityStatus activity={guild.activity} />
</GuildTile>
