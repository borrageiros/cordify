<script lang="ts">
	import { requesterName } from '#lib/components/player/requester-name.ts';
	import RadioMenu from '#lib/components/radio/RadioMenu.svelte';
	import TrackRow from '#lib/components/track/TrackRow.svelte';
	import DragHandle from '#lib/components/ui/DragHandle.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { QueueEntry } from '#lib/types/player.ts';

	interface Props {
		entry: QueueEntry;
		/** Zero-based place in the upcoming list. */
		index: number;
		/** Whether this entry is the one being dragged. */
		dragging: boolean;
		/** Plays this entry right away. */
		onjump: () => void;
		ondragstart: (y: number) => void;
		ondragmove: (y: number) => void;
		ondragend: (dropped: boolean) => void;
		/** Moves the entry one place with the keyboard: -1 up, 1 down. */
		onstep: (delta: -1 | 1) => void;
		onremove: () => void;
	}

	let {
		entry,
		index,
		dragging,
		onjump,
		ondragstart,
		ondragmove,
		ondragend,
		onstep,
		onremove
	}: Props = $props();
	const locale = getLocale();
	const title = $derived(entry.track.title);
</script>

<!-- Lifted while dragged: it follows the pointer above the others (moved by the list). -->
<div class={['rounded-card transition-shadow', dragging && 'bg-surface-hover shadow-lg']}>
	<TrackRow
		track={entry.track}
		number={index + 1}
		detail={requesterName(entry.requester, locale.t)}
	>
		{#snippet leading()}
			<!-- Into the row's padding and closer to the number: the handle needs little room. -->
			<span class="-mr-1 -ml-2 flex">
				<DragHandle
					label={locale.t('web.queue.reorder', { title })}
					onstart={ondragstart}
					onmove={ondragmove}
					onend={ondragend}
					{onstep}
				/>
			</span>
		{/snippet}
		{#snippet actions()}
			<RadioMenu track={entry.track} trackRef={{ entryId: entry.entryId }} />
			<IconButton
				icon="play"
				size="sm"
				label={locale.t('web.queue.playNow', { title })}
				onclick={onjump}
			/>
			<IconButton
				icon="trash"
				size="sm"
				label={locale.t('web.queue.remove', { title })}
				onclick={onremove}
			/>
		{/snippet}
	</TrackRow>
</div>
