<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { APP_NAME } from '#lib/brand.ts';
	import PlaylistSettings from '#lib/components/library/PlaylistSettings.svelte';
	import { getLibrary } from '#lib/components/library/library-state.svelte.ts';
	import { getPlayer } from '#lib/components/player/player-connection.svelte.ts';
	import TrackListView from '#lib/components/track/TrackListView.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { CatalogTrack } from '#lib/types/catalog.ts';
	import type { QueuePosition } from '#lib/types/player.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const locale = getLocale();
	const player = getPlayer();
	const library = getLibrary();
	const playlistId = $derived(data.playlist.id);

	function play(trackIds: string[], position: QueuePosition): void {
		void player.send({ type: 'enqueue', trackIds, position });
	}
</script>

<svelte:head>
	<title>{data.playlist.name} · {APP_NAME}</title>
</svelte:head>

<TrackListView
	title={data.playlist.name}
	subtitle={`${locale.t(data.playlist.scope === 'user' ? 'web.library.personal' : 'web.library.server')} · ${locale.t('web.library.songCount', { count: data.playlist.trackCount })}`}
	tracks={data.tracks}
	playable
	empty={locale.t('web.library.emptyPlaylist')}
	onplay={play}
>
	{#snippet headerActions()}
		<PlaylistSettings
			name={data.playlist.name}
			onrename={async (name: string) =>
				(await library.send({ type: 'renamePlaylist', playlistId, name })) !== undefined}
			ondelete={async () => {
				if ((await library.send({ type: 'deletePlaylist', playlistId })) === undefined) return;
				await goto(resolve('/guilds/[guildId=snowflake]', { guildId: data.guild.id }));
			}}
		/>
	{/snippet}
	{#snippet rowActions(item: CatalogTrack)}
		<IconButton
			icon="trash"
			size="sm"
			label={locale.t('web.library.removeFromPlaylist', { title: item.track.title })}
			onclick={() => {
				void library.send({
					type: 'removeFromPlaylist',
					playlistId,
					track: { catalogId: item.id }
				});
			}}
		/>
	{/snippet}
</TrackListView>
