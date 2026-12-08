<script lang="ts">
	import StatsCell from '#lib/components/stats/StatsCell.svelte';
	import StatsTable from '#lib/components/stats/StatsTable.svelte';
	import EmptyNote from '#lib/components/stats/EmptyNote.svelte';
	import GuildName from '#lib/components/stats/GuildName.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { AdminGuild } from '#lib/types/admin.ts';

	interface Props {
		guilds: readonly AdminGuild[];
		/** Also the members and when the bot joined, for the full list. */
		detailed?: boolean;
	}

	let { guilds, detailed = false }: Props = $props();
	const locale = getLocale();

	const DATE_FORMAT = { dateStyle: 'medium' } as const;
	const columns = $derived([
		{ label: locale.t('web.stats.columns.server') },
		...(detailed
			? [
					{ label: locale.t('web.admin.columns.members'), numeric: true },
					{ label: locale.t('web.admin.columns.joined') }
				]
			: []),
		{ label: locale.t('web.stats.columns.plays'), numeric: true }
	]);
</script>

<!-- Servers with their plays in the period; the full list adds members and join date. -->
{#if guilds.length === 0}
	<EmptyNote text={locale.t('web.stats.noData')} />
{:else}
	<StatsTable {columns}>
		{#each guilds as guild (guild.id)}
			<tr class="border-t border-border">
				<StatsCell><GuildName {guild} showId /></StatsCell>
				{#if detailed}
					<StatsCell numeric>
						{guild.memberCount === null ? '—' : locale.formatNumber(guild.memberCount)}
					</StatsCell>
					<StatsCell>
						{guild.joinedAt === null ? '—' : locale.formatDate(guild.joinedAt, DATE_FORMAT)}
					</StatsCell>
				{/if}
				<StatsCell numeric>{locale.formatNumber(guild.plays)}</StatsCell>
			</tr>
		{/each}
	</StatsTable>
{/if}
