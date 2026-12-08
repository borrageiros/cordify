<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ResolvedPathname } from '$app/types';
	import PeriodPicker from './PeriodPicker.svelte';
	import type { StatsPeriod } from '#lib/types/stats.ts';

	interface Props {
		title: string;
		period: StatsPeriod;
		/** The page itself, which the period links point to. */
		href: ResolvedPathname;
		/** Next to the title, such as a refresh button. */
		actions?: Snippet;
		/** Under the title, such as who can see the page. */
		note?: string;
	}

	let { title, period, href, actions, note }: Props = $props();
</script>

<!-- The top of a stats page: its title, and the period it covers. -->
<header class="flex flex-col gap-4">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div class="flex min-w-0 flex-col gap-1">
			<h1 class="truncate text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
			{#if note !== undefined}
				<p class="text-sm text-text-muted">{note}</p>
			{/if}
		</div>
		{@render actions?.()}
	</div>
	<PeriodPicker current={period} {href} />
</header>
