<script lang="ts">
	import TrackCard from './TrackCard.svelte';
	import type { CatalogTrack } from '#lib/types/catalog.ts';
	import type { QueuePosition } from '#lib/types/player.ts';

	interface Props {
		title: string;
		tracks: readonly CatalogTrack[];
		onplay: (trackId: string, position: QueuePosition) => void;
	}

	let { title, tracks, onplay }: Props = $props();
</script>

<!-- A titled grid of track cards, like a shelf on a home page. Hidden when empty. -->
{#if tracks.length > 0}
	<section class="flex flex-col gap-2">
		<h2 class="text-xl font-bold tracking-tight">{title}</h2>
		<ul class="-mx-3 grid grid-cols-2 @xl:grid-cols-3 @2xl:grid-cols-4 @5xl:grid-cols-6">
			{#each tracks as item (item.id)}
				<li>
					<TrackCard
						track={item.track}
						catalogId={item.id}
						onplay={(position: QueuePosition) => {
							onplay(item.id, position);
						}}
					/>
				</li>
			{/each}
		</ul>
	</section>
{/if}
