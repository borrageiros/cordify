<script lang="ts">
	import { APP_NAME } from '#lib/brand.ts';
	import { getPlayer } from '#lib/components/player/player-connection.svelte.ts';
	import TrackSection from '#lib/components/track/TrackSection.svelte';
	import LoadingNote from '#lib/components/ui/LoadingNote.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { QueuePosition } from '#lib/types/player.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const locale = getLocale();
	const player = getPlayer();

	function play(trackId: string, position: QueuePosition): void {
		void player.send({ type: 'enqueue', trackIds: [trackId], position });
	}
</script>

<svelte:head>
	<title>{data.guild.name} · {APP_NAME}</title>
</svelte:head>

{#await data.recommended}
	{#if data.home.recent.length > 0}
		<LoadingNote message={locale.t('web.home.loadingRecommended')} size="sm" />
	{/if}
{:then recommended}
	<TrackSection title={locale.t('web.home.recommended')} tracks={recommended} onplay={play} />
{/await}

{#if data.home.recent.length === 0}
	<p class="text-text-muted">{locale.t('web.home.empty')}</p>
{:else}
	<TrackSection title={locale.t('web.home.recent')} tracks={data.home.recent} onplay={play} />
	<TrackSection
		title={locale.t('web.home.mostPlayed')}
		tracks={data.home.mostPlayed}
		onplay={play}
	/>
{/if}
