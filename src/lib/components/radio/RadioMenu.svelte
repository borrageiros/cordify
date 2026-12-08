<script lang="ts">
	import RadioMenuItems from './RadioMenuItems.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { TrackRef } from '#lib/types/library.ts';
	import type { Track } from '#lib/types/player.ts';

	interface Props {
		track: Track;
		/** How the server finds the song again, for its radio. */
		trackRef: TrackRef;
		/** `up` in the player bar, at the bottom of the screen. */
		placement?: 'up' | 'down';
	}

	let { track, trackRef, placement = 'down' }: Props = $props();
	const locale = getLocale();
</script>

<!-- A menu with just the radios of a song, where its other options have buttons of their own. -->
<Dropdown icon="radio" size="sm" label={locale.t('web.radio.menu')} {placement}>
	{#snippet children(close: () => void)}
		<RadioMenuItems {track} {trackRef} {close} />
	{/snippet}
</Dropdown>
