<script lang="ts">
	import PlayButton from './PlayButton.svelte';
	import TrackActions from './TrackActions.svelte';
	import Artwork from '#lib/components/ui/Artwork.svelte';
	import type { QueuePosition, Track } from '#lib/types/player.ts';

	interface Props {
		track: Track;
		/** Catalog id of the track, for the library buttons. */
		catalogId: string;
		onplay: (position: QueuePosition) => void;
	}

	let { track, catalogId, onplay }: Props = $props();
</script>

<article
	class="group flex flex-col gap-3 rounded-card p-3 transition-colors focus-within:bg-surface hover:bg-surface"
>
	<div class="relative">
		<Artwork src={track.artworkUrl} alt={track.title} size="fill" />
		<div
			class="absolute right-2 bottom-2 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
		>
			<PlayButton title={track.title} variant="accent" {onplay} />
		</div>
	</div>
	<div class="flex flex-col gap-1">
		<div class="min-w-0">
			<p class="truncate text-sm font-semibold">{track.title}</p>
			<p class="truncate text-xs text-text-muted">{track.author}</p>
		</div>
		<TrackActions {track} trackRef={{ catalogId }} {onplay} withoutPlay />
	</div>
</article>
