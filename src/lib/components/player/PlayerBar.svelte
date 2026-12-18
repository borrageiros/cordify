<script lang="ts">
	import PlaybackSettings from './PlaybackSettings.svelte';
	import PlayerControls from './PlayerControls.svelte';
	import ProgressBar from './ProgressBar.svelte';
	import TrackSummary from './TrackSummary.svelte';
	import VolumeControl from './VolumeControl.svelte';
	import LikeButton from '#lib/components/library/LikeButton.svelte';
	import TrackOptions from '#lib/components/track/TrackOptions.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PlayerAction } from '#lib/types/player-actions.ts';
	import type { PlayerSnapshot, QueueEntry } from '#lib/types/player.ts';

	interface Props {
		snapshot: PlayerSnapshot;
		/** The loaded track: the bar is only shown while there is one. */
		current: QueueEntry;
		positionMs: number;
		/** Time left on the sleep timer, counted down by the connection. */
		sleepRemainingMs: number | null;
		/** Whether the lyrics page is open: the lyrics button then closes it. */
		lyricsOpen: boolean;
		onlyrics: () => void;
		onaction: (action: PlayerAction) => void;
		/** Whether the queue page is open: the queue button then closes it. */
		queueOpen: boolean;
		onqueue: () => void;
	}

	let {
		snapshot,
		current,
		positionMs,
		sleepRemainingMs,
		lyricsOpen,
		onlyrics,
		onaction,
		queueOpen,
		onqueue
	}: Props = $props();
	const locale = getLocale();
</script>

<!-- Docked to the bottom: the guild layout gives it the space below the scrolling columns. On
     large screens it is as tall as the sidebar's profile next to it, so their borders line up. -->
<section
	aria-label={locale.t('web.player.bar')}
	class="-mx-4 grid shrink-0 gap-3 border-t border-border bg-sidebar px-4 py-3 sm:-mx-6 sm:px-6 md:grid-cols-player md:items-center lg:h-dock"
>
	<div class="min-w-0">
		<div class="flex items-center gap-2">
			<TrackSummary track={current.track} />
			<LikeButton track={current.track} trackRef={{ entryId: current.entryId }} />
			<TrackOptions track={current.track} trackRef={{ entryId: current.entryId }} placement="up" />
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

	<div class="flex min-w-0 items-center justify-end gap-2">
		<IconButton
			icon="microphone"
			label={locale.t('web.player.lyrics')}
			active={lyricsOpen}
			onclick={onlyrics}
		/>
		<IconButton
			icon="queue"
			label={locale.t('web.player.queueToggle')}
			active={queueOpen}
			onclick={onqueue}
		/>
		<PlaybackSettings {snapshot} {sleepRemainingMs} {onaction} />
		<!-- Narrows before anything else when the bar is short of room. -->
		<div class="hidden max-w-40 min-w-0 flex-1 md:block">
			<VolumeControl
				volume={snapshot.volume}
				onchange={(volume: number) => {
					onaction({ type: 'volume', volume });
				}}
			/>
		</div>
	</div>
</section>
