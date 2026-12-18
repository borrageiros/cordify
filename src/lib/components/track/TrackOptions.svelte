<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getLibrary } from '#lib/components/library/library-state.svelte.ts';
	import RadioMenuItems from '#lib/components/radio/RadioMenuItems.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import MenuItem from '#lib/components/ui/MenuItem.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { TrackRef } from '#lib/types/library.ts';
	import type { QueuePosition, Track } from '#lib/types/player.ts';

	interface Props {
		track: Track;
		/** How the server finds this track again, for the library and the radios. */
		trackRef: TrackRef;
		/** Queues the track. Leave out for the one playing, which is already in the queue. */
		onplay?: ((position: QueuePosition) => void) | undefined;
		/** `up` in the player bar, at the bottom of the screen. */
		placement?: 'up' | 'down';
		/** Items of the page the track is on, such as "remove from this playlist". */
		extra?: Snippet<[close: () => void]> | undefined;
	}

	let { track, trackRef, onplay, placement = 'down', extra }: Props = $props();
	const locale = getLocale();
	const library = getLibrary();
	const liked = $derived(library.isLiked(track));

	/** The ways to queue a track, from the most to the least disruptive. */
	const QUEUE_OPTIONS = [
		{ position: 'now', icon: 'play', key: 'web.track.options.forcePlay' },
		{ position: 'next', icon: 'playNext', key: 'web.track.options.playNext' },
		{ position: 'last', icon: 'queueAdd', key: 'web.track.options.addToQueue' }
	] as const;
</script>

<!-- Everything that can be done with a track, in one menu. A click on the track itself queues it. -->
<Dropdown
	icon="more"
	size="sm"
	wide
	{placement}
	label={locale.t('web.track.options.label', { title: track.title })}
>
	{#snippet children(close: () => void)}
		{#if onplay !== undefined}
			{#each QUEUE_OPTIONS as option (option.position)}
				<MenuItem
					icon={option.icon}
					label={locale.t(option.key)}
					onclick={() => {
						close();
						onplay(option.position);
					}}
				/>
			{/each}
		{/if}
		{#if library.view !== null}
			{#if onplay !== undefined}
				<hr class="my-1 border-border" />
			{/if}
			<MenuItem
				icon="playlistAdd"
				label={locale.t('web.track.options.addToPlaylist')}
				onclick={() => {
					close();
					library.pickPlaylist([trackRef]);
				}}
			/>
			<MenuItem
				icon={liked ? 'heartFilled' : 'heart'}
				label={locale.t(liked ? 'web.track.options.unlike' : 'web.track.options.like')}
				onclick={() => {
					close();
					void library.toggleLike(trackRef, track);
				}}
			/>
		{/if}
		<hr class="my-1 border-border" />
		<RadioMenuItems {track} {trackRef} {close} />
		{#if extra !== undefined}
			<hr class="my-1 border-border" />
			{@render extra(close)}
		{/if}
	{/snippet}
</Dropdown>
