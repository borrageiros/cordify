<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import GuildsTable from '#lib/components/admin/GuildsTable.svelte';
	import NodesTable from '#lib/components/admin/NodesTable.svelte';
	import OverviewTiles from '#lib/components/admin/OverviewTiles.svelte';
	import PlayersTable from '#lib/components/admin/PlayersTable.svelte';
	import ActivitySection from '#lib/components/stats/ActivitySection.svelte';
	import PeopleTable from '#lib/components/stats/PeopleTable.svelte';
	import StatsHeader from '#lib/components/stats/StatsHeader.svelte';
	import StatsSection from '#lib/components/stats/StatsSection.svelte';
	import TracksTable from '#lib/components/stats/TracksTable.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { APP_NAME } from '#lib/brand.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const locale = getLocale();
	const stats = $derived(data.stats);

	const TIME_FORMAT = { timeStyle: 'medium' } as const;
</script>

<svelte:head>
	<title>{locale.t('web.admin.title')} · {APP_NAME}</title>
</svelte:head>

<!-- Statistics for the bot's admins. The data is read once per load; Refresh loads it again. -->
<div class="flex flex-col gap-8 p-4 sm:p-6">
	<StatsHeader title={locale.t('web.admin.title')} period={stats.period} href={resolve('/admin')}>
		{#snippet actions()}
			<div class="flex items-center gap-3 text-sm text-text-muted">
				<span>
					{locale.t('web.admin.generatedAt', {
						time: locale.formatDate(stats.generatedAt, TIME_FORMAT)
					})}
				</span>
				<Button variant="ghost" onclick={() => refreshAll()}>
					{locale.t('web.admin.refresh')}
				</Button>
			</div>
		{/snippet}
	</StatsHeader>

	<OverviewTiles overview={stats.overview} />

	<ActivitySection activity={stats.activity} />

	<StatsSection title={locale.t('web.admin.players')}>
		<PlayersTable players={stats.players} />
	</StatsSection>

	<div class="grid gap-8 @4xl:grid-cols-2">
		<StatsSection title={locale.t('web.admin.topGuilds')}>
			<GuildsTable guilds={stats.topGuilds} />
		</StatsSection>
		<StatsSection title={locale.t('web.admin.topUsers')}>
			<PeopleTable people={stats.topUsers} />
		</StatsSection>
		<StatsSection title={locale.t('web.admin.topTracks')}>
			<TracksTable tracks={stats.topTracks} />
		</StatsSection>
		<StatsSection title={locale.t('web.admin.nodes')}>
			<NodesTable nodes={stats.nodes} />
		</StatsSection>
	</div>

	<StatsSection title={locale.t('web.admin.guilds')}>
		<GuildsTable guilds={stats.guilds} detailed />
	</StatsSection>
</div>
