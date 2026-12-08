<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import VoiceConnectionChip from './VoiceConnectionChip.svelte';
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import IconLink from '#lib/components/ui/IconLink.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { GuildSummary } from '#lib/types/user.ts';

	interface Props {
		guild: GuildSummary;
		backHref: ResolvedPathname;
		/** The library page, linked on small screens where the sidebar is hidden. */
		libraryHref: ResolvedPathname;
		/** The server's stats page. */
		statsHref: ResolvedPathname;
		/** Whether the stats page is the one shown, to highlight its link. */
		statsOpen: boolean;
		/** Whether live updates are flowing; shows a hint while (re)connecting. */
		connected: boolean;
		/** The bot's voice channel while it is in one, or `null` when it is not connected. */
		voice: { channelName: string | null } | null;
		/** Opens the Discord commands panel. */
		onhelp: () => void;
		/** Disconnects the bot from its voice channel. */
		onleave: () => void;
	}

	let {
		guild,
		backHref,
		libraryHref,
		statsHref,
		statsOpen,
		connected,
		voice,
		onhelp,
		onleave
	}: Props = $props();
	const locale = getLocale();
</script>

<div class="flex items-center gap-3">
	<IconLink href={backHref} icon="back" label={locale.t('web.player.back')} smallOnly />
	<Avatar
		src={guild.iconUrl}
		alt={guild.iconUrl === null ? locale.t('web.guilds.noIcon') : guild.name}
		fallback={guild.name.charAt(0)}
		shape="rounded"
	/>
	<h1 class="truncate text-2xl font-bold tracking-tight">{guild.name}</h1>
	{#if !connected}
		<span class="text-sm text-text-muted">{locale.t('web.player.connecting')}</span>
	{/if}
	{#if voice !== null}
		<VoiceConnectionChip channelName={voice.channelName} {onleave} />
	{/if}
	<div class="ml-auto flex items-center">
		<IconLink
			href={statsHref}
			icon="stats"
			label={locale.t('web.stats.guild.title')}
			current={statsOpen}
		/>
		<IconButton icon="help" label={locale.t('web.help.title')} onclick={onhelp} />
	</div>
	<IconLink href={libraryHref} icon="library" label={locale.t('web.library.title')} smallOnly />
</div>
