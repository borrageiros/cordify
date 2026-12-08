<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { getLibrary } from '#lib/components/library/library-state.svelte.ts';
	import { getPlayer } from '#lib/components/player/player-connection.svelte.ts';
	import TrackListView from '#lib/components/track/TrackListView.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { CatalogTrack } from '#lib/types/catalog.ts';
	import {
		createdPlaylistSchema,
		MAX_PLAYLIST_NAME_LENGTH,
		type PlaylistScope
	} from '#lib/types/library.ts';
	import type { QueuePosition } from '#lib/types/player.ts';
	import type { RadioKind } from '#lib/types/radio.ts';

	interface Props {
		title: string;
		kind: RadioKind;
		tracks: readonly CatalogTrack[];
	}

	let { title, kind, tracks }: Props = $props();
	const locale = getLocale();
	const player = getPlayer();
	const library = getLibrary();

	const SAVE_SCOPES = ['user', 'guild'] as const satisfies readonly PlaylistScope[];

	function play(trackIds: string[], position: QueuePosition): void {
		void player.send({ type: 'enqueue', trackIds, position });
	}

	/** Saves the radio as a playlist and opens it, as Spotify does, which shows that it worked. */
	async function save(scope: PlaylistScope): Promise<void> {
		const created = createdPlaylistSchema.safeParse(
			await library.send({
				type: 'createPlaylist',
				name: title.slice(0, MAX_PLAYLIST_NAME_LENGTH),
				scope,
				tracks: tracks.map(({ id }) => ({ catalogId: id }))
			})
		);
		if (!created.success) return;
		await goto(
			resolve('/guilds/[guildId=snowflake]/playlists/[playlistId]', {
				guildId: player.guildId,
				playlistId: created.data.playlistId
			})
		);
	}
</script>

<!-- A radio's tracks, playable like a playlist, and saved as one to keep them. -->
<TrackListView
	{title}
	subtitle={`${locale.t(`web.radio.kinds.${kind}`)} · ${locale.t('web.library.songCount', { count: tracks.length })}`}
	{tracks}
	playable
	empty={locale.t('web.radio.empty')}
	onplay={play}
>
	{#snippet headerActions()}
		{#if library.view !== null && tracks.length > 0}
			{#each SAVE_SCOPES as scope (scope)}
				<IconButton
					icon={scope === 'user' ? 'playlistAdd' : 'library'}
					label={locale.t(scope === 'user' ? 'web.radio.saveToMine' : 'web.radio.saveToServer')}
					onclick={() => void save(scope)}
				/>
			{/each}
		{/if}
	{/snippet}
</TrackListView>
