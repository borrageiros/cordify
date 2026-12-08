<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { STATS_PERIOD_NAMES, STATS_PERIOD_PARAM, type StatsPeriod } from '#lib/types/stats.ts';

	interface Props {
		current: StatsPeriod;
		/** The stats page itself; each period links to it with its query string. */
		href: ResolvedPathname;
	}

	let { current, href }: Props = $props();
	const locale = getLocale();
</script>

<!-- Links, so each period has its own URL and the page reloads its data from the server. -->
<nav aria-label={locale.t('web.stats.period')} class="flex flex-wrap gap-1.5">
	{#each STATS_PERIOD_NAMES as period (period)}
		<!-- The path is already resolved; only the query string is added. -->
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<a
			href={`${href}?${STATS_PERIOD_PARAM}=${period}`}
			aria-current={period === current ? 'page' : undefined}
			class={[
				'rounded-pill px-3 py-1.5 text-sm font-semibold transition-colors',
				'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
				period === current
					? 'bg-accent text-on-accent'
					: 'bg-surface text-text-muted hover:bg-surface-hover hover:text-text'
			]}
		>
			{locale.t(`web.stats.periods.${period}`)}
		</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	{/each}
</nav>
