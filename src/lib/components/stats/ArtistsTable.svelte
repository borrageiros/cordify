<script lang="ts">
	import EmptyNote from './EmptyNote.svelte';
	import StatsCell from './StatsCell.svelte';
	import StatsTable from './StatsTable.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { StatsArtist } from '#lib/types/stats.ts';

	interface Props {
		artists: readonly StatsArtist[];
	}

	let { artists }: Props = $props();
	const locale = getLocale();
</script>

<!-- The most played artists in the period, as the tracks name them. -->
{#if artists.length === 0}
	<EmptyNote text={locale.t('web.stats.noData')} />
{:else}
	<StatsTable
		columns={[
			{ label: locale.t('web.stats.columns.rank'), numeric: true },
			{ label: locale.t('web.stats.columns.artist') },
			{ label: locale.t('web.stats.columns.plays'), numeric: true }
		]}
	>
		{#each artists as artist, index (artist.name)}
			<tr class="border-t border-border">
				<StatsCell numeric>{index + 1}</StatsCell>
				<StatsCell>{artist.name}</StatsCell>
				<StatsCell numeric>{locale.formatNumber(artist.plays)}</StatsCell>
			</tr>
		{/each}
	</StatsTable>
{/if}
