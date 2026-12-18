<script lang="ts">
	import { resolve } from '$app/paths';
	import { APP_NAME } from '#lib/brand.ts';
	import ActivitySection from '#lib/components/stats/ActivitySection.svelte';
	import ArtistsTable from '#lib/components/stats/ArtistsTable.svelte';
	import GuildsPlaysTable from '#lib/components/stats/GuildsPlaysTable.svelte';
	import StatsHeader from '#lib/components/stats/StatsHeader.svelte';
	import StatsSection from '#lib/components/stats/StatsSection.svelte';
	import StatTiles from '#lib/components/stats/StatTiles.svelte';
	import TracksTable from '#lib/components/stats/TracksTable.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { hoursAndMinutes } from '#lib/utils/format-stats.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const locale = getLocale();
	const stats = $derived(data.stats);

	const tiles = $derived([
		{
			key: 'plays',
			label: locale.t('web.stats.tiles.plays'),
			value: locale.formatNumber(stats.plays)
		},
		{
			key: 'listened',
			label: locale.t('web.stats.tiles.listened'),
			value: locale.t('web.stats.listened', hoursAndMinutes(stats.listenedMs)),
			note: locale.t('web.stats.approximate')
		},
		{
			key: 'guilds',
			label: locale.t('web.stats.tiles.guilds'),
			value: locale.formatNumber(stats.guildCount)
		}
	]);
</script>

<svelte:head>
	<title>{locale.t('web.stats.mine.title')} · {APP_NAME}</title>
</svelte:head>

<!-- What the signed-in person asked for in the period, on every server. Only they see it. -->
<div class="flex flex-col gap-8 p-4 sm:p-6">
	<StatsHeader
		title={locale.t('web.stats.mine.title')}
		note={locale.t('web.stats.mine.privacy')}
		period={stats.period}
		href={resolve('/stats')}
	/>
	<StatTiles {tiles} />
	<ActivitySection activity={stats.activity} />
	<div class="grid gap-8 @4xl:grid-cols-2">
		<StatsSection title={locale.t('web.stats.topArtists')}>
			<ArtistsTable artists={stats.topArtists} />
		</StatsSection>
		<StatsSection title={locale.t('web.stats.topGuilds')}>
			<GuildsPlaysTable guilds={stats.topGuilds} />
		</StatsSection>
	</div>
	<StatsSection title={locale.t('web.stats.topTracks')}>
		<TracksTable tracks={stats.topTracks} />
	</StatsSection>
</div>
