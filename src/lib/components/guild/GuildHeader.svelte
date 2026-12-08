<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import VoiceConnectionChip from './VoiceConnectionChip.svelte';
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { GuildSummary } from '#lib/types/user.ts';

	interface Props {
		guild: GuildSummary;
		backHref: ResolvedPathname;
		/** The library page, linked on small screens where the sidebar is hidden. */
		libraryHref: ResolvedPathname;
		/** Whether live updates are flowing; shows a hint while (re)connecting. */
		connected: boolean;
		/** The bot's voice channel while it is in one, or `null` when it is not connected. */
		voice: { channelName: string | null } | null;
		/** Opens the Discord commands panel. */
		onhelp: () => void;
		/** Disconnects the bot from its voice channel. */
		onleave: () => void;
	}

	let { guild, backHref, libraryHref, connected, voice, onhelp, onleave }: Props = $props();
	const locale = getLocale();
</script>

<div class="flex items-center gap-3">
	<!-- The type of `backHref` already requires a resolved path. -->
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a
		href={backHref}
		class="rounded-full p-2 text-text-muted hover:bg-surface-hover hover:text-text focus-visible:outline-2 focus-visible:outline-accent lg:hidden"
		aria-label={locale.t('web.player.back')}
		title={locale.t('web.player.back')}
	>
		<Icon name="back" />
	</a>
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
	<div class="ml-auto">
		<IconButton icon="help" label={locale.t('web.help.title')} onclick={onhelp} />
	</div>
	<!-- The type of `libraryHref` already requires a resolved path. -->
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a
		href={libraryHref}
		class="rounded-full p-2 text-text-muted hover:bg-surface-hover hover:text-text focus-visible:outline-2 focus-visible:outline-accent lg:hidden"
		aria-label={locale.t('web.library.title')}
		title={locale.t('web.library.title')}
	>
		<Icon name="library" />
	</a>
</div>
