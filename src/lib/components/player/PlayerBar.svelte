<script lang="ts">
	import EqualizerPanel from './EqualizerPanel.svelte';
	import PlayerControls from './PlayerControls.svelte';
	import ProgressBar from './ProgressBar.svelte';
	import TrackSummary from './TrackSummary.svelte';
	import VolumeControl from './VolumeControl.svelte';
	import LikeButton from '#lib/components/library/LikeButton.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { Equalizer } from '#lib/types/equalizer.ts';
	import type { PlayerAction } from '#lib/types/player-actions.ts';
	import type { PlayerSnapshot, QueueEntry } from '#lib/types/player.ts';

	interface Props {
		snapshot: PlayerSnapshot;
		/** The loaded track: the bar is only shown while there is one. */
		current: QueueEntry;
		positionMs: number;
		onaction: (action: PlayerAction) => void;
		/** Opens the queue on screens too narrow to show it beside the page. */
		onqueue: () => void;
	}

	let { snapshot, current, positionMs, onaction, onqueue }: Props = $props();
	const locale = getLocale();
</script>

<!-- Docked to the bottom: the guild layout gives it the space below the scrolling columns. On
     large screens it is as tall as the sidebar's profile next to it, so their borders line up. -->
<section
	aria-label={locale.t('web.player.bar')}
	class="-mx-4 grid shrink-0 gap-3 border-t border-border bg-sidebar px-4 py-3 sm:-mx-6 sm:px-6 md:grid-cols-3 md:items-center lg:h-dock"
>
	<div class="min-w-0">
		<div class="flex items-center gap-2">
			<TrackSummary track={current.track} />
			<LikeButton track={current.track} trackRef={{ entryId: current.entryId }} />
		</div>
	</div>

	<div class="flex flex-col gap-1">
		<PlayerControls {snapshot} {onaction} />
		<ProgressBar
			track={current.track}
			{positionMs}
			onseek={(position: number) => {
				onaction({ type: 'seek', positionMs: position });
			}}
		/>
	</div>

	<div class="flex items-center justify-end gap-2">
		<IconButton
			icon="autoplay"
			label={locale.t('web.player.autoplay')}
			active={snapshot.autoplay}
			onclick={() => {
				onaction({ type: 'autoplay', enabled: !snapshot.autoplay });
			}}
		/>
		<div class="xl:hidden">
			<IconButton icon="queue" label={locale.t('web.player.queueToggle')} onclick={onqueue} />
		</div>
		<Dropdown icon="equalizer" label={locale.t('web.player.equalizer')} placement="up" wide>
			<EqualizerPanel
				equalizer={snapshot.equalizer}
				onchange={(equalizer: Equalizer) => {
					onaction({ type: 'equalizer', equalizer });
				}}
			/>
		</Dropdown>
		<IconButton
			icon="power"
			label={locale.t('web.player.leave')}
			danger
			onclick={() => {
				onaction({ type: 'leave' });
			}}
		/>
		<div class="hidden md:block">
			<VolumeControl
				volume={snapshot.volume}
				onchange={(volume: number) => {
					onaction({ type: 'volume', volume });
				}}
			/>
		</div>
	</div>
</section>
