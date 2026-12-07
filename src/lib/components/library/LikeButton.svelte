<script lang="ts">
	import { getLibrary } from './library-state.svelte.ts';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { TrackRef } from '#lib/types/library.ts';
	import type { Track } from '#lib/types/player.ts';

	interface Props {
		trackRef: TrackRef;
		track: Track;
		size?: 'sm' | 'md';
	}

	let { trackRef, track, size = 'sm' }: Props = $props();
	const locale = getLocale();
	const library = getLibrary();
	const liked = $derived(library.isLiked(track));
</script>

{#if library.view !== null}
	<IconButton
		icon={liked ? 'heartFilled' : 'heart'}
		{size}
		active={liked}
		label={locale.t(liked ? 'web.library.unlike' : 'web.library.like', { title: track.title })}
		onclick={() => {
			void library.toggleLike(trackRef, track);
		}}
	/>
{/if}
