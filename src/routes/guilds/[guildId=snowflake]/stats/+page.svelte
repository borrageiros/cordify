<script lang="ts">
	import { resolve } from '$app/paths';
	import { APP_NAME } from '#lib/brand.ts';
	import ActivitySection from '#lib/components/stats/ActivitySection.svelte';
	import ArtistsTable from '#lib/components/stats/ArtistsTable.svelte';
	import PeopleTable from '#lib/components/stats/PeopleTable.svelte';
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
			key: 'listeners',
			label: locale.t('web.stats.tiles.listeners'),
			value: locale.formatNumber(stats.listeners)
		},
		{
			key: 'listened',
			label: locale.t('web.stats.tiles.listened'),
			value: locale.t('web.stats.listened', hoursAndMinutes(stats.listenedMs)),
			note: locale.t('web.stats.approximate')
		}
	]);
</script>

<svelte:head>
	<title>{locale.t('web.stats.guild.title')} · {APP_NAME}</title>
</svelte:head>

<!-- What this server has played in the period, for its members. -->
<div class="flex flex-col gap-8">
	<StatsHeader
		title={locale.t('web.stats.guild.heading', { name: data.guild.name })}
		period={stats.period}
		href={resolve('/guilds/[guildId=snowflake]/stats', { guildId: data.guild.id })}
	/>
	<StatTiles {tiles} />
	<ActivitySection activity={stats.activity} />
	<div class="grid gap-8 @4xl:grid-cols-2">
		<StatsSection title={locale.t('web.stats.topPeople')}>
			<PeopleTable people={stats.topPeople} />
		</StatsSection>
		<StatsSection title={locale.t('web.stats.topArtists')}>
			<ArtistsTable artists={stats.topArtists} />
		</StatsSection>
	</div>
	<StatsSection title={locale.t('web.stats.topTracks')}>
		<TracksTable tracks={stats.topTracks} />
	</StatsSection>
</div>
