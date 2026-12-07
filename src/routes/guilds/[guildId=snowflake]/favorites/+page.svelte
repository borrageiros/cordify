<script lang="ts">
	import { APP_NAME } from '#lib/brand.ts';
	import { getPlayer } from '#lib/components/player/player-connection.svelte.ts';
	import TrackListView from '#lib/components/track/TrackListView.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { QueuePosition } from '#lib/types/player.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const locale = getLocale();
	const player = getPlayer();

	function play(trackIds: string[], position: QueuePosition): void {
		void player.send({ type: 'enqueue', trackIds, position });
	}
</script>

<svelte:head>
	<title>{locale.t('web.library.favorites')} · {APP_NAME}</title>
</svelte:head>

<TrackListView
	title={locale.t('web.library.favorites')}
	subtitle={locale.t('web.library.songCount', { count: data.tracks.length })}
	tracks={data.tracks}
	playable
	empty={locale.t('web.library.emptyFavorites')}
	onplay={play}
/>
