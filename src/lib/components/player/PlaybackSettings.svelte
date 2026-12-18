<script lang="ts">
	import PlaybackSettingsPanel from './PlaybackSettingsPanel.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PlayerAction } from '#lib/types/player-actions.ts';
	import type { PlayerSnapshot } from '#lib/types/player.ts';
	import { hasSettingsOn } from '#lib/utils/playback-settings.ts';

	interface Props {
		snapshot: PlayerSnapshot;
		/** Time left on the sleep timer, counted down by the connection. */
		sleepRemainingMs: number | null;
		onaction: (action: PlayerAction) => void;
	}

	let { snapshot, sleepRemainingMs, onaction }: Props = $props();
	const locale = getLocale();
</script>

<!-- The "sound and playback" menu of the player bar. Its button turns accent while a setting
     inside is on, so a changed sound or a running sleep timer is never out of sight. -->
<Dropdown
	icon="equalizer"
	label={locale.t('web.player.settings.title')}
	placement="up"
	wide
	highlighted={hasSettingsOn(snapshot)}
>
	{#snippet children(close: () => void)}
		<PlaybackSettingsPanel {snapshot} {sleepRemainingMs} {onaction} {close} />
	{/snippet}
</Dropdown>
