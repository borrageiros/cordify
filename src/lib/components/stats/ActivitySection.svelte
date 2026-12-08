<script lang="ts">
	import ActivityChart from './ActivityChart.svelte';
	import StatsSection from './StatsSection.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { StatsActivity } from '#lib/types/stats.ts';

	interface Props {
		activity: StatsActivity;
	}

	let { activity }: Props = $props();
	const locale = getLocale();
</script>

<!-- Plays over the period, titled with the size of its buckets. -->
<StatsSection
	title={locale.t('web.stats.activity', { unit: locale.t(`web.stats.units.${activity.unit}`) })}
>
	<ActivityChart {activity} />
</StatsSection>
