<script lang="ts">
	import type { Snippet } from 'svelte';
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import GuildHeader from './GuildHeader.svelte';
	import KeyboardShortcuts from '#lib/components/player/KeyboardShortcuts.svelte';
	import LiveNotices from '#lib/components/player/LiveNotices.svelte';
	import MediaSession from '#lib/components/player/MediaSession.svelte';
	import NowPlayingPanel from '#lib/components/player/NowPlayingPanel.svelte';
	import PlayerBar from '#lib/components/player/PlayerBar.svelte';
	import SearchBar from '#lib/components/player/SearchBar.svelte';
	import { getPlayer } from '#lib/components/player/player-connection.svelte.ts';
	import { getHelp } from '#lib/components/help/help-state.svelte.ts';
	import PlaylistPicker from '#lib/components/library/PlaylistPicker.svelte';
	import { getLibrary } from '#lib/components/library/library-state.svelte.ts';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Drawer from '#lib/components/ui/Drawer.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PlayerAction } from '#lib/types/player-actions.ts';
	import { SEARCH_QUERY_PARAM } from '#lib/types/player-actions.ts';
	import type { GuildSummary } from '#lib/types/user.ts';

	interface Props {
		guild: GuildSummary;
		/** The signed-in user's id, so their own actions are not announced back to them. */
		selfId: string | null;
		/** The page: home, search results... */
		children: Snippet;
	}

	let { guild, selfId, children }: Props = $props();
	const locale = getLocale();
	const player = getPlayer();
	const library = getLibrary();
	const help = getHelp();
	let queueOpen = $state(false);
	let middle: HTMLDivElement | undefined = $state();

	// The middle column scrolls on its own, not the window, so SvelteKit's scroll reset on
	// navigation does not reach it: without this, a new search keeps the previous one's offset.
	afterNavigate(() => {
		middle?.scrollTo({ top: 0 });
	});

	/** The player while a track is loaded. The queue and the player bar only show then. */
	const loaded = $derived.by(() => {
		const snapshot = player.snapshot;
		const current = snapshot?.current ?? null;
		if (snapshot === null || current === null) return null;
		return { snapshot, current };
	});

	const homeHref = $derived(resolve('/guilds/[guildId=snowflake]', { guildId: guild.id }));
	const lyricsHref = $derived(resolve('/guilds/[guildId=snowflake]/lyrics', { guildId: guild.id }));
	const lyricsOpen = $derived(page.url.pathname === lyricsHref);
	const statsHref = $derived(resolve('/guilds/[guildId=snowflake]/stats', { guildId: guild.id }));

	function act(action: PlayerAction): void {
		void player.send(action);
	}
</script>

<!-- A guild's pages: search and the page in the middle, the queue on the right, the player below.
     The middle and the queue fill the space above the player and scroll independently. A scroll
     container clips what sticks out of it, so the middle one has room on its sides (kept out of
     the layout by a negative margin) for card hovers that bleed past the content edge. -->
<div class="flex min-h-0 flex-1 gap-6">
	<div
		bind:this={middle}
		class="-mx-3 flex min-w-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-3 pb-8"
	>
		<!-- Stays at the top while the page scrolls; the background hides what passes under it. -->
		<div class="sticky top-0 z-10 -mx-3 flex flex-col gap-4 bg-bg px-3 pt-4 pb-2">
			<GuildHeader
				{guild}
				backHref={resolve('/')}
				libraryHref={resolve('/guilds/[guildId=snowflake]/library', { guildId: guild.id })}
				{statsHref}
				statsOpen={page.url.pathname === statsHref}
				connected={player.connected}
				voice={player.snapshot === null ? null : { channelName: player.voiceChannelName }}
				onhelp={help.open}
				onleave={() => {
					act({ type: 'leave' });
				}}
			/>
			<SearchBar
				action={resolve('/guilds/[guildId=snowflake]/search', { guildId: guild.id })}
				query={page.url.searchParams.get(SEARCH_QUERY_PARAM) ?? ''}
			/>
		</div>
		{#if player.error !== null}
			<Alert message={locale.t(`errors.${player.error.code}`, player.error.params)} />
		{/if}
		{#if library.error !== null}
			<Alert message={locale.t(`errors.${library.error.code}`, library.error.params)} />
		{/if}
		{#if player.failedTrack !== null}
			<Alert message={locale.t('web.player.trackFailed', { title: player.failedTrack })} />
		{/if}
		{@render children()}
	</div>

	{#if loaded !== null}
		<aside
			aria-label={locale.t('web.player.nowPlaying')}
			class="hidden w-80 shrink-0 overflow-y-auto overscroll-contain pt-4 pb-8 xl:block"
		>
			<NowPlayingPanel {...loaded} onaction={act} />
		</aside>
	{/if}
</div>

<!-- Closing it when the track is gone also resets `queueOpen`, through the dialog's close event. -->
<Drawer
	open={queueOpen && loaded !== null}
	label={locale.t('web.player.nowPlaying')}
	closeLabel={locale.t('web.player.closeQueue')}
	onclose={() => {
		queueOpen = false;
	}}
>
	{#if loaded !== null}
		<NowPlayingPanel {...loaded} onaction={act} />
	{/if}
</Drawer>

<PlaylistPicker />

<KeyboardShortcuts snapshot={player.snapshot} onaction={act} />
<MediaSession snapshot={player.snapshot} onaction={act} />
<LiveNotices {selfId} />

<!-- Hidden while nothing is loaded: there is nothing to control. -->
{#if loaded !== null}
	<PlayerBar
		{...loaded}
		positionMs={player.positionMs}
		sleepRemainingMs={player.sleepRemainingMs}
		{lyricsOpen}
		onlyrics={() => {
			void goto(lyricsOpen ? homeHref : lyricsHref);
		}}
		onaction={act}
		onqueue={() => {
			queueOpen = true;
		}}
	/>
{/if}
