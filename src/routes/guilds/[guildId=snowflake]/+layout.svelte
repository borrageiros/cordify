<script lang="ts">
	import GuildWorkspace from '#lib/components/guild/GuildWorkspace.svelte';
	import PlayerScope from '#lib/components/player/PlayerScope.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
</script>

<!-- Keyed by guild, so switching servers opens a fresh connection to the new one. -->
{#key data.guild.id}
	<PlayerScope guildId={data.guild.id}>
		<GuildWorkspace
			guild={data.guild}
			selfId={data.user?.id ?? null}
			listsGuilds={data.activityGuildId === null}
		>
			{@render children()}
		</GuildWorkspace>
	</PlayerScope>
{/key}
