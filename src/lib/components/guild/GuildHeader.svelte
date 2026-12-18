<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import VoiceConnectionChip from './VoiceConnectionChip.svelte';
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import IconLink from '#lib/components/ui/IconLink.svelte';
	import LoadingNote from '#lib/components/ui/LoadingNote.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { GuildSummary } from '#lib/types/user.ts';

	interface Props {
		guild: GuildSummary;
		/** The server's home page, with its recommendations: its name and channel link there. */
		homeHref: ResolvedPathname;
		/** The server list, linked on small screens; `null` where there is none (an Activity). */
		backHref: ResolvedPathname | null;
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
		homeHref,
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

<div class="flex items-center gap-3 @max-xl:flex-wrap">
	{#if backHref !== null}
		<IconLink href={backHref} icon="back" label={locale.t('web.player.back')} smallOnly />
	{/if}
	<!-- The type of `homeHref` already requires a resolved path. -->
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a
		href={homeHref}
		class="flex min-w-0 items-center gap-3 rounded-card focus-visible:outline-2 focus-visible:outline-accent"
	>
		<Avatar
			src={guild.iconUrl}
			alt={guild.iconUrl === null ? locale.t('web.guilds.noIcon') : guild.name}
			fallback={guild.name.charAt(0)}
			shape="rounded"
		/>
		<h1 class="truncate text-2xl font-bold tracking-tight hover:underline">{guild.name}</h1>
	</a>
	{#if !connected}
		<LoadingNote message={locale.t('web.player.connecting')} size="sm" />
	{/if}
	{#if voice !== null}
		<!-- On a narrow column it takes a line of its own below, so the server's name keeps its room. -->
		<div class="flex min-w-0 @max-xl:order-last @max-xl:w-full">
			<VoiceConnectionChip channelName={voice.channelName} {homeHref} {onleave} />
		</div>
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
