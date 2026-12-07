<script lang="ts">
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PlayerAction } from '#lib/types/player-actions.ts';
	import type { PlayerSnapshot } from '#lib/types/player.ts';
	import { nextLoopMode } from '#lib/utils/next-loop-mode.ts';

	interface Props {
		snapshot: PlayerSnapshot;
		onaction: (action: PlayerAction) => void;
	}

	let { snapshot, onaction }: Props = $props();
	const locale = getLocale();
	const playing = $derived(snapshot.status === 'playing');
	const idle = $derived(snapshot.current === null);
</script>

<div class="flex items-center justify-center gap-2">
	<IconButton
		icon="shuffle"
		label={locale.t('web.player.shuffle')}
		disabled={snapshot.upcoming.length < 2}
		onclick={() => {
			onaction({ type: 'shuffle' });
		}}
	/>
	<IconButton
		icon="previous"
		label={locale.t('web.player.previous')}
		disabled={idle && !snapshot.hasPrevious}
		onclick={() => {
			onaction({ type: 'previous' });
		}}
	/>
	<IconButton
		icon={playing ? 'pause' : 'play'}
		label={locale.t(playing ? 'web.player.pause' : 'web.player.play')}
		variant="primary"
		size="lg"
		disabled={idle}
		onclick={() => {
			onaction({ type: playing ? 'pause' : 'resume' });
		}}
	/>
	<IconButton
		icon="next"
		label={locale.t('web.player.next')}
		disabled={idle}
		onclick={() => {
			onaction({ type: 'skip' });
		}}
	/>
	<IconButton
		icon={snapshot.loop === 'track' ? 'repeatOne' : 'repeat'}
		label={locale.t(`web.player.loop.${snapshot.loop}`)}
		active={snapshot.loop !== 'off'}
		onclick={() => {
			onaction({ type: 'loop', mode: nextLoopMode(snapshot.loop) });
		}}
	/>
	<IconButton
		icon="stop"
		label={locale.t('web.player.stop')}
		size="sm"
		disabled={idle}
		onclick={() => {
			onaction({ type: 'stop' });
		}}
	/>
</div>
