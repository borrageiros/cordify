<script lang="ts">
	import { requesterName } from './requester-name.ts';
	import Artwork from '#lib/components/ui/Artwork.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { QueueEntry } from '#lib/types/player.ts';

	interface Props {
		entry: QueueEntry;
	}

	let { entry }: Props = $props();
	const locale = getLocale();
	const track = $derived(entry.track);
</script>

<section class="flex flex-col gap-4">
	<Artwork src={track.artworkUrl} alt={track.title} size="fill" />
	<div class="flex min-w-0 flex-col gap-1">
		<h2 class="line-clamp-2 text-2xl font-bold tracking-tight text-balance">
			{#if track.uri === null}
				{track.title}
			{:else}
				<!-- External link to the track's source page, so there is nothing to resolve. -->
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a href={track.uri} target="_blank" rel="noopener noreferrer" class="hover:underline">
					{track.title}
				</a>
			{/if}
		</h2>
		<p class="truncate text-text-muted">{track.author}</p>
		<p class="truncate text-xs text-text-muted">
			{locale.t('web.player.requestedBy', { name: requesterName(entry.requester, locale.t) })}
		</p>
	</div>
</section>
