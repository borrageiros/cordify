<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';

	interface Props {
		/** The bot's voice channel; `null` when the server does not know its name. */
		channelName: string | null;
		/** Disconnects the bot from the channel. */
		onleave: () => void;
	}

	let { channelName, onleave }: Props = $props();
	const locale = getLocale();
</script>

<!-- Where the bot is connected, with the button that disconnects it. Shown while the bot is in a
     voice channel, even with nothing playing, since that is when the player bar is hidden. -->
<span class="flex min-w-0 items-center gap-1 rounded-pill bg-surface py-0.5 pr-0.5 pl-3 text-sm">
	<span class="shrink-0 text-accent"><Icon name="volume" size="sm" /></span>
	<span class="truncate text-text-muted">
		{channelName ?? locale.t('web.player.inVoiceChannel')}
	</span>
	<IconButton
		icon="power"
		label={locale.t('web.player.leave')}
		size="sm"
		danger
		onclick={onleave}
	/>
</span>
