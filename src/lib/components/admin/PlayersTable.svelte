<script lang="ts">
	import StatsCell from '#lib/components/stats/StatsCell.svelte';
	import StatsTable from '#lib/components/stats/StatsTable.svelte';
	import EmptyNote from '#lib/components/stats/EmptyNote.svelte';
	import GuildName from '#lib/components/stats/GuildName.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { AdminPlayer } from '#lib/types/admin.ts';

	interface Props {
		players: readonly AdminPlayer[];
	}

	let { players }: Props = $props();
	const locale = getLocale();

	const trackOf = (player: AdminPlayer): string => {
		if (player.title === null) return locale.t('web.admin.idle');
		const track = `${player.title} · ${player.author ?? ''}`;
		return player.status === 'paused' ? `${locale.t('web.admin.paused')} · ${track}` : track;
	};
</script>

<!-- Every player now: where it is, who listens and what it plays. -->
{#if players.length === 0}
	<EmptyNote text={locale.t('web.admin.noPlayers')} />
{:else}
	<StatsTable
		columns={[
			{ label: locale.t('web.stats.columns.server') },
			{ label: locale.t('web.admin.columns.channel') },
			{ label: locale.t('web.admin.columns.listeners'), numeric: true },
			{ label: locale.t('web.stats.columns.track') },
			{ label: locale.t('web.admin.columns.queue'), numeric: true }
		]}
	>
		{#each players as player (player.guild.id)}
			<tr class="border-t border-border">
				<StatsCell><GuildName guild={player.guild} showId /></StatsCell>
				<StatsCell>{player.channelName ?? '—'}</StatsCell>
				<StatsCell numeric>{locale.formatNumber(player.listeners)}</StatsCell>
				<StatsCell>{trackOf(player)}</StatsCell>
				<StatsCell numeric>{locale.formatNumber(player.upcoming)}</StatsCell>
			</tr>
		{/each}
	</StatsTable>
{/if}
