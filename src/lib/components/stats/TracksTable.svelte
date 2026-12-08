<script lang="ts">
	import StatsCell from './StatsCell.svelte';
	import StatsTable from './StatsTable.svelte';
	import EmptyNote from './EmptyNote.svelte';
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { StatsTrack } from '#lib/types/stats.ts';

	interface Props {
		tracks: readonly StatsTrack[];
	}

	let { tracks }: Props = $props();
	const locale = getLocale();
</script>

<!-- The most played songs in the period. -->
{#if tracks.length === 0}
	<EmptyNote text={locale.t('web.stats.noData')} />
{:else}
	<StatsTable
		columns={[
			{ label: locale.t('web.stats.columns.rank'), numeric: true },
			{ label: locale.t('web.stats.columns.track') },
			{ label: locale.t('web.stats.columns.plays'), numeric: true }
		]}
	>
		{#each tracks as track, index (`${track.title}\u0000${track.author}`)}
			<tr class="border-t border-border">
				<StatsCell numeric>{index + 1}</StatsCell>
				<StatsCell>
					<span class="flex min-w-0 items-center gap-2">
						<Avatar
							src={track.artworkUrl}
							alt={track.title}
							fallback={track.title.charAt(0)}
							shape="rounded"
						/>
						<span class="flex min-w-0 flex-col">
							<span class="truncate font-medium">{track.title}</span>
							<span class="truncate text-xs text-text-muted">{track.author}</span>
						</span>
					</span>
				</StatsCell>
				<StatsCell numeric>{locale.formatNumber(track.plays)}</StatsCell>
			</tr>
		{/each}
	</StatsTable>
{/if}
