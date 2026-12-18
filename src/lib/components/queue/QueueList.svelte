<script lang="ts">
	import QueueItem from './QueueItem.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PlayerAction } from '#lib/types/player-actions.ts';
	import type { QueueEntry } from '#lib/types/player.ts';
	import { dragShift, moveItem, moveTarget, slotAt } from '#lib/utils/drop-slot.ts';

	interface Props {
		entries: readonly QueueEntry[];
		/** Sends an action and tells whether the server accepted it, to undo a move shown early. */
		onsend: (action: PlayerAction) => Promise<boolean>;
	}

	let { entries, onsend }: Props = $props();
	const locale = getLocale();

	/**
	 * The entry being dragged: where it was, the gap it would drop into, and how far it is from
	 * its place. Positions are taken when the drag starts, relative to the list, so the items
	 * moving aside do not change them and a scrolling list is still followed.
	 */
	interface Drag {
		readonly entryId: string;
		readonly from: number;
		/** Vertical middle of each item, from the top of the list. */
		readonly middles: readonly number[];
		/** Height of the dragged item: how far the others move to make room. */
		readonly heightPx: number;
		/** Where the pointer was on the item when the drag started, from the top of the list. */
		readonly grabY: number;
		slot: number;
		offsetY: number;
	}

	let drag = $state<Drag | null>(null);
	let list: HTMLOListElement | undefined = $state();

	/**
	 * A move just dropped, shown until the server's next queue replaces `entries`, so the list
	 * does not jump back to the old order in between. Tied to the `entries` it was made on.
	 */
	let dropped = $state<{ basis: readonly QueueEntry[]; from: number; to: number } | null>(null);
	const shown = $derived(
		dropped !== null && dropped.basis === entries
			? moveItem(entries, dropped.from, dropped.to)
			: entries
	);

	function listTop(): number {
		return list?.getBoundingClientRect().top ?? 0;
	}

	function startDrag(entryId: string, from: number, y: number): void {
		const top = listTop();
		const boxes = [...(list?.children ?? [])].map((item) => item.getBoundingClientRect());
		drag = {
			entryId,
			from,
			middles: boxes.map((box) => box.top - top + box.height / 2),
			heightPx: boxes[from]?.height ?? 0,
			grabY: y - top,
			slot: from,
			offsetY: 0
		};
	}

	function moveDrag(y: number): void {
		if (drag === null) return;
		const inList = y - listTop();
		drag.slot = slotAt(drag.middles, inList);
		drag.offsetY = inList - drag.grabY;
	}

	async function move(entryId: string, toIndex: number): Promise<void> {
		const accepted = await onsend({ type: 'move', entryId, toIndex });
		// Refused (such as by someone outside the voice channel): back to the real order.
		if (!accepted) dropped = null;
	}

	function drop(isDropped: boolean): void {
		const target = drag === null ? null : moveTarget(drag.from, drag.slot);
		if (isDropped && drag !== null && target !== null) {
			dropped = { basis: entries, from: drag.from, to: target };
			void move(drag.entryId, target);
		}
		drag = null;
	}

	/** The dragged item follows the pointer; the others slide aside to open its gap. */
	function offsetOf(index: number): number {
		if (drag === null) return 0;
		if (index === drag.from) return drag.offsetY;
		return dragShift(index, drag.from, drag.slot) * drag.heightPx;
	}
</script>

<section class="flex flex-col gap-2">
	<div class="flex items-center justify-between">
		<h2 class="text-lg font-bold">{locale.t('web.queue.title')}</h2>
		{#if entries.length > 0}
			<Button
				variant="ghost"
				onclick={() => {
					void onsend({ type: 'clear' });
				}}
			>
				{locale.t('web.queue.clear')}
			</Button>
		{/if}
	</div>
	{#if entries.length === 0}
		<p class="text-sm text-text-muted">{locale.t('web.queue.empty')}</p>
	{:else}
		<ol bind:this={list} class={['flex flex-col', drag !== null && 'select-none']}>
			{#each shown as entry, index (entry.entryId)}
				<!-- While dragging, the others slide (unless motion is reduced); on drop the list
				     takes its new order at once, with nothing left to animate. -->
				<li
					class={[
						'relative',
						drag !== null && index !== drag.from && 'motion-safe:transition-transform',
						drag?.from === index && 'z-10'
					]}
					style:transform={offsetOf(index) === 0
						? undefined
						: `translateY(${String(offsetOf(index))}px)`}
				>
					<QueueItem
						{entry}
						{index}
						dragging={drag?.entryId === entry.entryId}
						onjump={() => {
							void onsend({ type: 'jump', entryId: entry.entryId });
						}}
						ondragstart={(y: number) => {
							startDrag(entry.entryId, index, y);
						}}
						ondragmove={moveDrag}
						ondragend={drop}
						onstep={(delta: -1 | 1) => {
							const toIndex = index + delta;
							if (toIndex >= 0 && toIndex < entries.length) void move(entry.entryId, toIndex);
						}}
						onremove={() => {
							void onsend({ type: 'remove', entryId: entry.entryId });
						}}
					/>
				</li>
			{/each}
		</ol>
	{/if}
</section>
