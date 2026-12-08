<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import CreatePlaylistForm from './CreatePlaylistForm.svelte';
	import { getLibrary } from './library-state.svelte.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import {
		createdPlaylistSchema,
		type LibraryView,
		type PlaylistScope,
		type PlaylistSource
	} from '#lib/types/library.ts';

	interface Props {
		guildId: string;
		view: LibraryView;
		/** Path of the open page, to highlight its entry. */
		currentPath: string;
	}

	let { guildId, view, currentPath }: Props = $props();
	const locale = getLocale();
	const library = getLibrary();
	let creating = $state(false);

	const favoritesHref = $derived(resolve('/guilds/[guildId=snowflake]/favorites', { guildId }));
	const playlistHref = (playlistId: string) =>
		resolve('/guilds/[guildId=snowflake]/playlists/[playlistId]', { guildId, playlistId });
	const itemClass = (href: string): string =>
		[
			'flex items-center gap-3 rounded-card px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent',
			href === currentPath
				? 'bg-surface-hover text-text'
				: 'text-text-muted hover:bg-surface hover:text-text'
		].join(' ');

	async function create(source: PlaylistSource, scope: PlaylistScope): Promise<boolean> {
		const created = createdPlaylistSchema.safeParse(
			await library.send(
				source.kind === 'empty'
					? { type: 'createPlaylist', name: source.name, scope, tracks: [] }
					: { type: 'importPlaylist', url: source.url, scope }
			)
		);
		if (!created.success) return false;
		creating = false;
		await goto(playlistHref(created.data.playlistId));
		return true;
	}
</script>

<nav aria-label={locale.t('web.library.title')} class="flex min-h-0 flex-col gap-2">
	<div class="flex items-center justify-between px-3">
		<h2 class="text-xs font-semibold tracking-widest text-text-muted uppercase">
			{locale.t('web.library.title')}
		</h2>
		<IconButton
			icon={creating ? 'close' : 'plus'}
			size="sm"
			active={creating}
			label={locale.t(creating ? 'web.library.cancel' : 'web.library.newPlaylist')}
			onclick={() => {
				creating = !creating;
			}}
		/>
	</div>
	{#if creating}
		<div class="px-3 pb-2"><CreatePlaylistForm oncreate={create} allowLink /></div>
	{/if}
	<ul class="flex flex-col gap-1 overflow-y-auto">
		<li>
			<a
				href={favoritesHref}
				class={itemClass(favoritesHref)}
				aria-current={favoritesHref === currentPath ? 'page' : undefined}
			>
				<span
					class="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent text-on-accent"
				>
					<Icon name="heartFilled" size="sm" />
				</span>
				<span class="min-w-0">
					<span class="block truncate font-medium text-text">
						{locale.t('web.library.favorites')}
					</span>
					<span class="block text-xs">
						{locale.t('web.library.songCount', { count: view.favoritesCount })}
					</span>
				</span>
			</a>
		</li>
		{#each view.playlists as playlist (playlist.id)}
			{@const href = playlistHref(playlist.id)}
			<li>
				<!-- `href` comes from resolve() above. -->
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a {href} class={itemClass(href)} aria-current={href === currentPath ? 'page' : undefined}>
					<span
						class="flex size-8 shrink-0 items-center justify-center rounded-md bg-surface-hover"
					>
						<Icon name="music" size="sm" />
					</span>
					<span class="min-w-0">
						<span class="block truncate font-medium text-text">{playlist.name}</span>
						<span class="block truncate text-xs">
							{locale.t(playlist.scope === 'user' ? 'web.library.personal' : 'web.library.server')}
							· {locale.t('web.library.songCount', { count: playlist.trackCount })}
						</span>
					</span>
				</a>
			</li>
		{/each}
	</ul>
</nav>
