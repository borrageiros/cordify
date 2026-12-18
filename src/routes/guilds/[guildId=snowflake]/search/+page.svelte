<script lang="ts">
	import { resolve } from '$app/paths';
	import { APP_NAME } from '#lib/brand.ts';
	import { getPlayer } from '#lib/components/player/player-connection.svelte.ts';
	import TrackListView from '#lib/components/track/TrackListView.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { QueuePosition } from '#lib/types/player.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const locale = getLocale();
	const player = getPlayer();

	const back = $derived({
		href: resolve('/guilds/[guildId=snowflake]', { guildId: data.guild.id }),
		label: locale.t('web.search.back')
	});

	function play(trackIds: string[], position: QueuePosition): void {
		void player.send({ type: 'enqueue', trackIds, position });
	}
</script>

<svelte:head>
	<title>{data.guild.name} · {APP_NAME}</title>
</svelte:head>

{#if data.query === ''}
	<p class="text-text-muted">{locale.t('web.search.hint')}</p>
{:else if data.error !== null}
	<Alert message={locale.t(`errors.${data.error.code}`, data.error.params)} />
{:else if data.result !== null}
	<TrackListView
		title={data.result.playlistName ?? locale.t('web.search.title', { query: data.query })}
		subtitle={data.result.playlistName === null
			? undefined
			: locale.t('web.search.playlist', { count: data.result.tracks.length })}
		{back}
		tracks={data.result.tracks}
		playable={data.result.playlistName !== null}
		onplay={play}
	/>
{/if}
