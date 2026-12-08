<script lang="ts">
	import { goto } from '$app/navigation';
	import { radioHref, type RadioSeed } from './radio-href.ts';
	import { getPlayer } from '#lib/components/player/player-connection.svelte.ts';
	import MenuItem from '#lib/components/ui/MenuItem.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { TrackRef } from '#lib/types/library.ts';
	import type { Track } from '#lib/types/player.ts';
	import { artistName } from '#lib/utils/artist-name.ts';

	interface Props {
		track: Track;
		/** How the server finds the song again, for its radio. */
		trackRef: TrackRef;
		/** Closes the menu these items are in. */
		close: () => void;
	}

	let { track, trackRef, close }: Props = $props();
	const locale = getLocale();
	const player = getPlayer();
	const artist = $derived(artistName(track.author));

	function open(seed: RadioSeed): void {
		close();
		// `radioHref` resolves the path; it only adds the query string.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		void goto(radioHref(player.guildId, seed));
	}
</script>

<!-- The radios of a song, as in Spotify: the song's own, or its artist's. -->
<MenuItem
	icon="radio"
	label={locale.t('web.radio.track')}
	onclick={() => {
		open({ track: trackRef });
	}}
/>
<MenuItem
	icon="radio"
	label={locale.t('web.radio.artist', { name: artist })}
	onclick={() => {
		open({ artist });
	}}
/>
