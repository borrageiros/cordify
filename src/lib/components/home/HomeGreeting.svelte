<script lang="ts">
	import { onMount } from 'svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { dayPeriodOf, type DayPeriod } from '#lib/utils/day-period.ts';

	interface Props {
		name: string;
	}

	let { name }: Props = $props();
	const locale = getLocale();

	// The server does not know the user's time zone: it renders a neutral greeting, and the
	// browser picks the one for its local time once mounted.
	let period: DayPeriod | null = $state(null);
	onMount(() => {
		period = dayPeriodOf(new Date().getHours());
	});
</script>

<h1 class="text-3xl font-bold tracking-tight sm:text-4xl">
	{locale.t(`web.welcome.greeting.${period ?? 'neutral'}`, { name })}
</h1>
