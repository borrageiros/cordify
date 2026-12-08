<script lang="ts">
	import EmptyNote from './EmptyNote.svelte';
	import GuildName from './GuildName.svelte';
	import StatsCell from './StatsCell.svelte';
	import StatsTable from './StatsTable.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { StatsGuild } from '#lib/types/stats.ts';

	interface Props {
		guilds: readonly StatsGuild[];
	}

	let { guilds }: Props = $props();
	const locale = getLocale();
</script>

<!-- The servers where someone asked for the most songs in the period. -->
{#if guilds.length === 0}
	<EmptyNote text={locale.t('web.stats.noData')} />
{:else}
	<StatsTable
		columns={[
			{ label: locale.t('web.stats.columns.server') },
			{ label: locale.t('web.stats.columns.plays'), numeric: true }
		]}
	>
		{#each guilds as guild (guild.id)}
			<tr class="border-t border-border">
				<StatsCell><GuildName {guild} /></StatsCell>
				<StatsCell numeric>{locale.formatNumber(guild.plays)}</StatsCell>
			</tr>
		{/each}
	</StatsTable>
{/if}
