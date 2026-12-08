<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { APP_NAME } from '#lib/brand.ts';
	import PlaylistSettings from '#lib/components/library/PlaylistSettings.svelte';
	import { getLibrary } from '#lib/components/library/library-state.svelte.ts';
	import { getPlayer } from '#lib/components/player/player-connection.svelte.ts';
	import TrackListView from '#lib/components/track/TrackListView.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import MenuItem from '#lib/components/ui/MenuItem.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { CatalogTrack } from '#lib/types/catalog.ts';
	import { createdPlaylistSchema } from '#lib/types/library.ts';
	import type { QueuePosition } from '#lib/types/player.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const locale = getLocale();
	const player = getPlayer();
	const library = getLibrary();
	const playlistId = $derived(data.playlist.id);

	/** A copy goes to the other side: a server playlist to the user's own, and back. */
	const copyScope = $derived(data.playlist.scope === 'guild' ? 'user' : 'guild');

	function play(trackIds: string[], position: QueuePosition): void {
		void player.send({ type: 'enqueue', trackIds, position });
	}

	/** Copies the playlist and opens the copy, which shows that it worked. */
	async function copy(): Promise<void> {
		const created = createdPlaylistSchema.safeParse(
			await library.send({ type: 'copyPlaylist', playlistId, scope: copyScope })
		);
		if (!created.success) return;
		await goto(
			resolve('/guilds/[guildId=snowflake]/playlists/[playlistId]', {
				guildId: data.guild.id,
				playlistId: created.data.playlistId
			})
		);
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
		<IconButton
			icon="copy"
			label={locale.t(copyScope === 'user' ? 'web.library.copyToMine' : 'web.library.copyToServer')}
			onclick={() => void copy()}
		/>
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
	{#snippet rowOptions(item: CatalogTrack, close: () => void)}
		<MenuItem
			icon="trash"
			danger
			label={locale.t('web.track.options.removeFromPlaylist')}
			onclick={() => {
				close();
				void library.send({
					type: 'removeFromPlaylist',
					playlistId,
					track: { catalogId: item.id }
				});
			}}
		/>
	{/snippet}
</TrackListView>
