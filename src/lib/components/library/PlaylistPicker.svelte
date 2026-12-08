<script lang="ts">
	import CreatePlaylistForm from './CreatePlaylistForm.svelte';
	import { getLibrary } from './library-state.svelte.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import Drawer from '#lib/components/ui/Drawer.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PlaylistScope, PlaylistSource } from '#lib/types/library.ts';

	const locale = getLocale();
	const library = getLibrary();

	async function addTo(playlistId: string): Promise<void> {
		const tracks = library.picking;
		if (tracks === null || tracks.length === 0) return;
		const done = await library.send({ type: 'addToPlaylist', playlistId, tracks: [...tracks] });
		if (done !== undefined) library.closePicker();
	}

	/** The form offers no links here, so the source is always an empty playlist with a name. */
	async function create(source: PlaylistSource, scope: PlaylistScope): Promise<boolean> {
		if (source.kind !== 'empty') return false;
		const done = await library.send({
			type: 'createPlaylist',
			name: source.name,
			scope,
			tracks: [...(library.picking ?? [])]
		});
		if (done === undefined) return false;
		library.closePicker();
		return true;
	}
</script>

<!-- One picker for the whole guild workspace, opened with `getLibrary().pickPlaylist(...)`. -->
<Drawer
	open={library.picking !== null}
	label={locale.t('web.library.pickPlaylist')}
	closeLabel={locale.t('web.library.cancel')}
	onclose={() => {
		library.closePicker();
	}}
>
	<div class="flex flex-col gap-6">
		<h2 class="text-xl font-bold">{locale.t('web.library.pickPlaylist')}</h2>
		<ul class="flex flex-col">
			{#each library.view?.playlists ?? [] as playlist (playlist.id)}
				<li>
					<Button variant="row" onclick={() => void addTo(playlist.id)}>
						<span class="truncate font-medium">{playlist.name}</span>
						<span class="shrink-0 text-xs text-text-muted">
							{locale.t(playlist.scope === 'user' ? 'web.library.personal' : 'web.library.server')}
						</span>
					</Button>
				</li>
			{:else}
				<li class="px-3 text-sm text-text-muted">{locale.t('web.library.noPlaylists')}</li>
			{/each}
		</ul>
		<section class="flex flex-col gap-3">
			<h3 class="font-semibold">{locale.t('web.library.newPlaylist')}</h3>
			<CreatePlaylistForm oncreate={create} />
		</section>
	</div>
</Drawer>
