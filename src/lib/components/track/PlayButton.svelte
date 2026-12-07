<script lang="ts">
	import { getPlayer } from '#lib/components/player/player-connection.svelte.ts';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { QueuePosition } from '#lib/types/player.ts';

	interface Props {
		/** Title of the track, for the accessible name. */
		title: string;
		onplay: (position: QueuePosition) => void;
		variant?: 'plain' | 'accent';
		size?: 'sm' | 'md';
	}

	let { title, onplay, variant = 'plain', size = 'md' }: Props = $props();
	const locale = getLocale();
	const player = getPlayer();
</script>

<!-- Plays the track when nothing is loaded, and queues it otherwise, so it never interrupts the
     current one by accident. Jumping to it is done from the queue. -->
{#if player.hasCurrent}
	<IconButton
		icon="queueAdd"
		{variant}
		{size}
		label={locale.t('web.track.addToQueue', { title })}
		onclick={() => {
			onplay('last');
		}}
	/>
{:else}
	<IconButton
		icon="play"
		{variant}
		{size}
		label={locale.t('web.track.playNow', { title })}
		onclick={() => {
			onplay('now');
		}}
	/>
{/if}
