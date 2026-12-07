<script lang="ts">
	import QueueItem from './QueueItem.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PlayerAction } from '#lib/types/player-actions.ts';
	import type { QueueEntry } from '#lib/types/player.ts';
	import { moveTarget, slotAt } from '#lib/utils/drop-slot.ts';

	interface Props {
		entries: readonly QueueEntry[];
		onaction: (action: PlayerAction) => void;
	}

	let { entries, onaction }: Props = $props();
	const locale = getLocale();

	/** The entry being dragged and the gap it would drop into. */
	let drag: { entryId: string; from: number; slot: number } | null = $state(null);
	let list: HTMLOListElement | undefined = $state();

	/** Read on every move, since the list may scroll while dragging. */
	function slotUnder(y: number): number {
		const items = list === undefined ? [] : [...list.children];
		return slotAt(
			items.map((item) => {
				const box = item.getBoundingClientRect();
				return box.top + box.height / 2;
			}),
			y
		);
	}

	function move(entryId: string, toIndex: number): void {
		onaction({ type: 'move', entryId, toIndex });
	}

	function drop(dropped: boolean): void {
		const target = drag === null ? null : moveTarget(drag.from, drag.slot);
		if (dropped && drag !== null && target !== null) move(drag.entryId, target);
		drag = null;
	}

	/** A line over the gap where the entry would land: above its item, or below the last one. */
	function dropLine(index: number): string {
		if (drag === null || moveTarget(drag.from, drag.slot) === null) return '';
		if (drag.slot === index)
			return 'before:absolute before:inset-x-3 before:-top-px before:h-0.5 before:rounded-pill before:bg-accent';
		if (drag.slot === entries.length && index === entries.length - 1)
			return 'after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-pill after:bg-accent';
		return '';
	}
</script>

<section class="flex flex-col gap-2">
	<div class="flex items-center justify-between">
		<h2 class="text-lg font-bold">{locale.t('web.queue.title')}</h2>
		{#if entries.length > 0}
			<Button
				variant="ghost"
				onclick={() => {
					onaction({ type: 'clear' });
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
			{#each entries as entry, index (entry.entryId)}
				<li class={['relative', dropLine(index)]}>
					<QueueItem
						{entry}
						{index}
						dragging={drag?.entryId === entry.entryId}
						onjump={() => {
							onaction({ type: 'jump', entryId: entry.entryId });
						}}
						ondragstart={() => {
							drag = { entryId: entry.entryId, from: index, slot: index };
						}}
						ondragmove={(y: number) => {
							if (drag !== null) drag.slot = slotUnder(y);
						}}
						ondragend={drop}
						onstep={(delta: -1 | 1) => {
							const toIndex = index + delta;
							if (toIndex >= 0 && toIndex < entries.length) move(entry.entryId, toIndex);
						}}
						onremove={() => {
							onaction({ type: 'remove', entryId: entry.entryId });
						}}
					/>
				</li>
			{/each}
		</ol>
	{/if}
</section>
