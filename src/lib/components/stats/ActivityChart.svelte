<script lang="ts">
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { ActivityBucket, StatsActivity } from '#lib/types/stats.ts';

	interface Props {
		activity: StatsActivity;
	}

	let { activity }: Props = $props();
	const buckets = $derived(activity.buckets);
	const locale = getLocale();

	// Buckets are UTC days or months, so they are labelled in UTC too.
	const DATE_FORMATS = {
		day: { day: 'numeric', month: 'short', timeZone: 'UTC' },
		month: { month: 'short', year: 'numeric', timeZone: 'UTC' }
	} as const satisfies Record<StatsActivity['unit'], Intl.DateTimeFormatOptions>;

	const max = $derived(Math.max(1, ...buckets.map(({ plays }) => plays)));
	const label = (bucket: ActivityBucket): string =>
		locale.formatDate(bucket.startsAt, DATE_FORMATS[activity.unit]);
	const first = $derived(buckets.at(0));
	const last = $derived(buckets.at(-1));
</script>

<!-- One series, so no legend: the section title names it. Each column is the hit target for
     its bar's tooltip; the table below has the same numbers for keyboards and screen readers. -->
<div class="flex flex-col gap-2 rounded-card bg-surface p-4">
	<div class="flex items-baseline justify-between text-xs text-text-muted tabular-nums">
		<span>{locale.formatNumber(max)}</span>
	</div>
	<div aria-hidden="true" class="flex h-40 items-end gap-0.5 border-b border-border">
		{#each buckets as bucket (bucket.startsAt)}
			<div class="group relative flex h-full min-w-0 flex-1 items-end justify-center">
				<span
					class="w-full max-w-6 rounded-t-sm bg-chart transition-opacity group-hover:opacity-80"
					style:height={`${String((bucket.plays / max) * 100)}%`}
				></span>
				<span
					class="pointer-events-none absolute bottom-full z-10 mb-1 rounded-md bg-surface-hover px-2 py-1 text-xs whitespace-nowrap text-text opacity-0 shadow-lg transition-opacity group-hover:opacity-100"
				>
					<strong class="tabular-nums">{locale.formatNumber(bucket.plays)}</strong>
					{label(bucket)}
				</span>
			</div>
		{/each}
	</div>
	{#if first !== undefined && last !== undefined}
		<div aria-hidden="true" class="flex justify-between text-xs text-text-muted">
			<span>{label(first)}</span>
			<span>{label(last)}</span>
		</div>
	{/if}
	<details class="text-sm">
		<summary class="cursor-pointer text-text-muted hover:text-text">
			{locale.t('web.stats.activityTable')}
		</summary>
		<table class="mt-2 w-full text-left">
			<thead class="text-xs text-text-muted">
				<tr>
					<th class="py-1 font-semibold">{locale.t('web.stats.columns.date')}</th>
					<th class="py-1 text-right font-semibold">{locale.t('web.stats.columns.plays')}</th>
				</tr>
			</thead>
			<tbody>
				{#each buckets as bucket (bucket.startsAt)}
					<tr class="border-t border-border">
						<td class="py-1">{label(bucket)}</td>
						<td class="py-1 text-right tabular-nums">{locale.formatNumber(bucket.plays)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</details>
</div>
