<script lang="ts">
	import PlayButton from './PlayButton.svelte';
	import LikeButton from '#lib/components/library/LikeButton.svelte';
	import { getLibrary } from '#lib/components/library/library-state.svelte.ts';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { TrackRef } from '#lib/types/library.ts';
	import type { QueuePosition, Track } from '#lib/types/player.ts';

	interface Props {
		track: Track;
		/** How the server finds this track again, for the library buttons. */
		trackRef: TrackRef;
		onplay: (position: QueuePosition) => void;
		/** Leaves out the play button, for places that show it as a separate, bigger one. */
		withoutPlay?: boolean;
	}

	let { track, trackRef, onplay, withoutPlay = false }: Props = $props();
	const locale = getLocale();
	const library = getLibrary();
	const title = $derived(track.title);
</script>

<div class="flex items-center">
	{#if !withoutPlay}
		<PlayButton {title} size="sm" {onplay} />
	{/if}
	<IconButton
		icon="playNext"
		size="sm"
		label={locale.t('web.track.playNext', { title })}
		onclick={() => {
			onplay('next');
		}}
	/>
	{#if library.view !== null}
		<IconButton
			icon="playlistAdd"
			size="sm"
			label={locale.t('web.library.addToPlaylist', { title })}
			onclick={() => {
				library.pickPlaylist([trackRef]);
			}}
		/>
		<LikeButton {track} {trackRef} />
	{/if}
</div>
