<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import MenuHeading from '#lib/components/ui/MenuHeading.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { SLEEP_CHOICES, type SleepChoice, type SleepTimerState } from '#lib/types/sleep-timer.ts';
	import { formatDuration } from '#lib/utils/format-duration.ts';

	interface Props {
		sleep: SleepTimerState | null;
		/** Time left while it runs on a timer, counted down by the caller. */
		remainingMs: number | null;
		onchoose: (choice: SleepChoice) => void;
	}

	let { sleep, remainingMs, onchoose }: Props = $props();
	const locale = getLocale();

	const status = $derived.by(() => {
		if (sleep?.kind === 'endOfTrack') return locale.t('web.player.sleepAtEnd');
		if (remainingMs === null) return null;
		return locale.t('web.player.sleepIn', { time: formatDuration(remainingMs) });
	});

	/** The choice to mark as current. A running timer marks none: only its time left is known. */
	const current = $derived<SleepChoice | null>(
		sleep === null ? 'off' : sleep.kind === 'endOfTrack' ? 'endOfTrack' : null
	);
</script>

<!-- The moon turns accent while the timer runs; the menu says how long is left. -->
<Dropdown
	icon="moon"
	label={locale.t('web.player.sleep')}
	placement="up"
	highlighted={sleep !== null}
>
	{#snippet children(close: () => void)}
		<MenuHeading>{locale.t('web.player.sleep')}</MenuHeading>
		{#if status !== null}
			<p class="px-3 pb-1 text-xs text-accent tabular-nums">{status}</p>
		{/if}
		{#each SLEEP_CHOICES as choice (choice)}
			<Button
				variant="row"
				current={choice === current}
				onclick={() => {
					onchoose(choice);
					close();
				}}
			>
				{locale.t(`sleep.choices.${choice}`)}
			</Button>
		{/each}
	{/snippet}
</Dropdown>
