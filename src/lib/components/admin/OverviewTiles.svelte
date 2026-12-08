<script lang="ts">
	import StatTiles from '#lib/components/stats/StatTiles.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { AdminOverview } from '#lib/types/admin.ts';
	import { durationParts, toMegabytes } from '#lib/utils/format-stats.ts';

	interface Props {
		overview: AdminOverview;
	}

	let { overview }: Props = $props();
	const locale = getLocale();

	const COUNTS = [
		'guilds',
		'members',
		'playingGuilds',
		'listeners',
		'plays',
		'users',
		'activeGuilds',
		'nodes',
		'sessions',
		'favorites',
		'playlists'
	] as const satisfies readonly (keyof AdminOverview)[];

	const tiles = $derived([
		...COUNTS.map((key) => ({
			key,
			label: locale.t(`web.admin.overview.${key}`),
			value: locale.formatNumber(overview[key])
		})),
		{
			key: 'uptime',
			label: locale.t('web.admin.overview.uptime'),
			value: locale.t('web.admin.uptime', durationParts(overview.uptimeMs))
		},
		{
			key: 'memory',
			label: locale.t('web.admin.overview.memory'),
			value: locale.t('web.admin.megabytes', {
				value: locale.formatNumber(toMegabytes(overview.memoryBytes))
			})
		}
	]);
</script>

<!-- The admin panel's headline numbers. -->
<StatTiles {tiles} />
