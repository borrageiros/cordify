<script lang="ts">
	import { APP_NAME } from '#lib/brand.ts';
	import LyricsView from '#lib/components/lyrics/LyricsView.svelte';
	import { getPlayer } from '#lib/components/player/player-connection.svelte.ts';
	import LoadingNote from '#lib/components/ui/LoadingNote.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const locale = getLocale();
	const player = getPlayer();

	const current = $derived(player.snapshot?.current ?? null);
	/** The lyrics loaded are for another track until the page reloads them for this one. */
	const stale = $derived(current !== null && current.entryId !== data.entryId);
</script>

<svelte:head>
	<title>{locale.t('web.lyrics.title')} · {APP_NAME}</title>
</svelte:head>

<!-- The current song's lyrics, reloaded whenever a new song starts. -->
<section aria-label={locale.t('web.lyrics.title')} class="flex flex-col gap-6 pb-[30vh]">
	{#if current === null || data.lyrics === null}
		<p class="text-text-muted">{locale.t('web.lyrics.nothingPlaying')}</p>
	{:else}
		<header class="flex flex-col">
			<h1 class="text-sm font-semibold tracking-widest text-text-muted uppercase">
				{locale.t('web.lyrics.title')}
			</h1>
			<p class="truncate text-lg font-bold">{current.track.title}</p>
			<p class="truncate text-sm text-text-muted">{current.track.author}</p>
		</header>
		{#if stale}
			<LoadingNote message={locale.t('web.lyrics.loading')} />
		{:else}
			{#await data.lyrics}
				<LoadingNote message={locale.t('web.lyrics.loading')} />
			{:then result}
				<LyricsView
					{result}
					positionMs={player.positionMs}
					onseek={(positionMs: number) => {
						void player.send({ type: 'seek', positionMs });
					}}
				/>
			{/await}
		{/if}
	{/if}
</section>
