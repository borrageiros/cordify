<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import Icon from '#lib/components/ui/Icon.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';

	interface Props {
		/** The bot's voice channel; `null` when the server does not know its name. */
		channelName: string | null;
		/** The server's home page, where the channel's name links to. */
		homeHref: ResolvedPathname;
		/** Disconnects the bot from the channel. */
		onleave: () => void;
	}

	let { channelName, homeHref, onleave }: Props = $props();
	const locale = getLocale();
</script>

<!-- Where the bot is connected, with the button that disconnects it. Shown while the bot is in a
     voice channel, even with nothing playing, since that is when the player bar is hidden. -->
<span class="flex min-w-0 items-center gap-1 rounded-pill bg-surface py-0.5 pr-0.5 pl-3 text-sm">
	<!-- The type of `homeHref` already requires a resolved path. -->
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a
		href={homeHref}
		class="flex min-w-0 items-center gap-1 rounded-pill text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-accent"
	>
		<span class="shrink-0 text-accent"><Icon name="volume" size="sm" /></span>
		<span class="truncate">{channelName ?? locale.t('web.player.inVoiceChannel')}</span>
	</a>
	<IconButton
		icon="power"
		label={locale.t('web.player.leave')}
		size="sm"
		danger
		onclick={onleave}
	/>
</span>
