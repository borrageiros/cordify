<script lang="ts">
	import StatsCell from '#lib/components/stats/StatsCell.svelte';
	import StatsTable from '#lib/components/stats/StatsTable.svelte';
	import EmptyNote from '#lib/components/stats/EmptyNote.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { AdminNode } from '#lib/types/admin.ts';
	import { durationParts } from '#lib/utils/format-stats.ts';

	interface Props {
		nodes: readonly AdminNode[];
	}

	let { nodes }: Props = $props();
	const locale = getLocale();
</script>

<!-- The connected Lavalink nodes and how loaded they are. -->
{#if nodes.length === 0}
	<EmptyNote text={locale.t('web.admin.noNodes')} />
{:else}
	<StatsTable
		columns={[
			{ label: locale.t('web.admin.columns.node') },
			{ label: locale.t('web.admin.columns.players'), numeric: true },
			{ label: locale.t('web.admin.columns.cpu'), numeric: true },
			{ label: locale.t('web.admin.columns.uptime'), numeric: true }
		]}
	>
		{#each nodes as node (node.id)}
			<tr class="border-t border-border">
				<StatsCell><span class="font-mono text-xs">{node.id}</span></StatsCell>
				<StatsCell numeric>
					{locale.formatNumber(node.playingPlayers)} / {locale.formatNumber(node.players)}
				</StatsCell>
				<StatsCell numeric>
					{locale.t('web.admin.percent', { value: locale.formatNumber(node.cpuPercent) })}
				</StatsCell>
				<StatsCell numeric>{locale.t('web.admin.uptime', durationParts(node.uptimeMs))}</StatsCell>
			</tr>
		{/each}
	</StatsTable>
{/if}
