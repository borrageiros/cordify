<script lang="ts">
	import PlayButton from './PlayButton.svelte';
	import TrackOptions from './TrackOptions.svelte';
	import { getPlayer } from '#lib/components/player/player-connection.svelte.ts';
	import Artwork from '#lib/components/ui/Artwork.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { QueuePosition, Track } from '#lib/types/player.ts';

	interface Props {
		track: Track;
		/** Catalog id of the track, for its options. */
		catalogId: string;
		onplay: (position: QueuePosition) => void;
	}

	let { track, catalogId, onplay }: Props = $props();
	const locale = getLocale();
	const player = getPlayer();
	const selectLabel = $derived(
		locale.t(player.hasCurrent ? 'web.track.addToQueue' : 'web.track.playNow', {
			title: track.title
		})
	);
</script>

<!-- A click anywhere on the card queues the track, like a row of a list. The card is a button
     stretched under its content; the play button and the options sit above it. -->
<article
	class="group relative flex flex-col gap-3 rounded-card p-3 transition-colors focus-within:bg-surface hover:bg-surface"
>
	<button
		type="button"
		class="absolute inset-0 cursor-pointer rounded-card focus-visible:outline-2 focus-visible:outline-accent"
		aria-label={selectLabel}
		title={selectLabel}
		onclick={() => {
			onplay('last');
		}}
	></button>
	<!-- Lets clicks through to the card's button: positioned after it, the artwork would take them. -->
	<div class="pointer-events-none relative">
		<Artwork src={track.artworkUrl} alt={track.title} size="fill" />
		<div
			class="pointer-events-auto absolute right-2 bottom-2 opacity-100 transition-opacity pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100"
		>
			<PlayButton title={track.title} variant="accent" {onplay} />
		</div>
	</div>
	<div class="flex items-center gap-1">
		<div class="pointer-events-none relative min-w-0 flex-1">
			<p class="truncate text-sm font-semibold">{track.title}</p>
			<p class="truncate text-xs text-text-muted">{track.author}</p>
		</div>
		<div class="relative">
			<TrackOptions {track} trackRef={{ catalogId }} {onplay} />
		</div>
	</div>
</article>
