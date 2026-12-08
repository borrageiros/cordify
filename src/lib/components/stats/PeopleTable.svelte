<script lang="ts">
	import EmptyNote from './EmptyNote.svelte';
	import StatsCell from './StatsCell.svelte';
	import StatsTable from './StatsTable.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { StatsPerson } from '#lib/types/stats.ts';

	type Person = Omit<StatsPerson, 'id'> & { readonly id?: string };

	interface Props {
		/** With ids only on the admin page; a server's members see each other by name. */
		people: readonly Person[];
	}

	let { people }: Props = $props();
	const locale = getLocale();
	const showIds = $derived(people.some(({ id }) => id !== undefined));
	const columns = $derived([
		{ label: locale.t('web.stats.columns.rank'), numeric: true },
		{ label: locale.t('web.stats.columns.user') },
		...(showIds ? [{ label: locale.t('web.stats.columns.id') }] : []),
		{ label: locale.t('web.stats.columns.plays'), numeric: true }
	]);
</script>

<!-- The people who asked for the most songs in the period. -->
{#if people.length === 0}
	<EmptyNote text={locale.t('web.stats.noData')} />
{:else}
	<StatsTable {columns}>
		<!-- Ranks are unique, while names (without ids) may not be. -->
		{#each people as person, index (index)}
			<tr class="border-t border-border">
				<StatsCell numeric>{index + 1}</StatsCell>
				<StatsCell>{person.name}</StatsCell>
				{#if showIds}
					<StatsCell><span class="font-mono text-xs text-text-muted">{person.id}</span></StatsCell>
				{/if}
				<StatsCell numeric>{locale.formatNumber(person.plays)}</StatsCell>
			</tr>
		{/each}
	</StatsTable>
{/if}
