<script lang="ts">
	import Artwork from '#lib/components/ui/Artwork.svelte';
	import type { Track } from '#lib/types/player.ts';

	interface Props {
		track: Track;
	}

	let { track }: Props = $props();
</script>

<div class="flex min-w-0 items-center gap-3">
	<Artwork src={track.artworkUrl} alt={track.title} />
	<div class="min-w-0">
		<p class="truncate text-sm font-medium">{track.title}</p>
		<p class="truncate text-xs text-text-muted">{track.author}</p>
	</div>
</div>
