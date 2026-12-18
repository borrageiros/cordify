<script lang="ts">
	import EffectsPanel from './EffectsPanel.svelte';
	import EqualizerPanel from './EqualizerPanel.svelte';
	import SleepTimerOptions from './SleepTimerOptions.svelte';
	import MenuItem from '#lib/components/ui/MenuItem.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { effectPresetOf, type Effects } from '#lib/types/effects.ts';
	import { presetOf, type Equalizer } from '#lib/types/equalizer.ts';
	import type { PlayerAction } from '#lib/types/player-actions.ts';
	import type { PlayerSnapshot } from '#lib/types/player.ts';
	import type { SleepChoice } from '#lib/types/sleep-timer.ts';
	import { formatDuration } from '#lib/utils/format-duration.ts';

	interface Props {
		snapshot: PlayerSnapshot;
		/** Time left on the sleep timer, counted down by the connection. */
		sleepRemainingMs: number | null;
		onaction: (action: PlayerAction) => void;
		/** Closes the menu, once an action is done. */
		close: () => void;
	}

	let { snapshot, sleepRemainingMs, onaction, close }: Props = $props();
	const locale = getLocale();

	/** The list of settings, or the panel of one of them. Starts on the list each time it opens. */
	let view = $state<'list' | 'equalizer' | 'effects' | 'sleep'>('list');

	const equalizerValue = $derived.by(() => {
		const preset = presetOf(snapshot.equalizer);
		return preset === null ? locale.t('equalizer.custom') : locale.t(`equalizer.presets.${preset}`);
	});

	const effectsValue = $derived.by(() => {
		const preset = effectPresetOf(snapshot.effects);
		return preset === null ? locale.t('effects.custom') : locale.t(`effects.presets.${preset}`);
	});

	const sleepValue = $derived.by(() => {
		if (snapshot.sleep === null) return locale.t('sleep.choices.off');
		if (snapshot.sleep.kind === 'endOfTrack') return locale.t('web.player.settings.sleepAtEnd');
		return sleepRemainingMs === null ? '' : formatDuration(sleepRemainingMs);
	});

	function showList(): void {
		view = 'list';
	}
</script>

<!-- The settings people change once in a while, so the player bar keeps only what is used while
     listening. Each row says what it is set to; the sound ones open their panel in place. -->
{#if view === 'list'}
	<MenuItem
		icon="autoplay"
		label={locale.t('web.player.settings.autoplay')}
		checked={snapshot.autoplay}
		onclick={() => {
			onaction({ type: 'autoplay', enabled: !snapshot.autoplay });
		}}
	/>
	<MenuItem
		icon="equalizer"
		label={locale.t('web.player.equalizer')}
		value={equalizerValue}
		opensPanel
		onclick={() => {
			view = 'equalizer';
		}}
	/>
	<MenuItem
		icon="effects"
		label={locale.t('web.player.effects')}
		value={effectsValue}
		opensPanel
		onclick={() => {
			view = 'effects';
		}}
	/>
	<MenuItem
		icon="moon"
		label={locale.t('web.player.settings.sleep')}
		value={sleepValue}
		opensPanel
		onclick={() => {
			view = 'sleep';
		}}
	/>
	<!-- Apart and in red: it ends the music and empties the queue. -->
	<hr class="my-1 border-border" />
	<MenuItem
		icon="stop"
		label={locale.t('web.player.settings.stop')}
		danger
		onclick={() => {
			close();
			onaction({ type: 'stop' });
		}}
	/>
{:else}
	<MenuItem icon="back" label={locale.t('web.player.settings.back')} onclick={showList} />
	<hr class="my-1 border-border" />
	{#if view === 'equalizer'}
		<EqualizerPanel
			equalizer={snapshot.equalizer}
			onchange={(equalizer: Equalizer) => {
				onaction({ type: 'equalizer', equalizer });
			}}
		/>
	{:else if view === 'effects'}
		<EffectsPanel
			effects={snapshot.effects}
			onchange={(effects: Effects) => {
				onaction({ type: 'effects', effects });
			}}
		/>
	{:else}
		<SleepTimerOptions
			sleep={snapshot.sleep}
			remainingMs={sleepRemainingMs}
			onchoose={(choice: SleepChoice) => {
				onaction({ type: 'sleep', choice });
				showList();
			}}
		/>
	{/if}
{/if}
