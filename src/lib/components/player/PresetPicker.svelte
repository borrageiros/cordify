<script lang="ts" generics="T extends string">
	import Chip from '#lib/components/ui/Chip.svelte';
	import MenuHeading from '#lib/components/ui/MenuHeading.svelte';

	interface Props {
		title: string;
		presets: readonly T[];
		/** The preset the values match, or `null` when they were set by hand. */
		current: T | null;
		/** The name shown for each preset. */
		labelOf: (preset: T) => string;
		/** Shown next to the title when the values match no preset. */
		customLabel: string;
		onselect: (preset: T) => void;
	}

	let { title, presets, current, labelOf, customLabel, onselect }: Props = $props();
</script>

<!-- A sound panel's title and its presets, as chips; the current one is highlighted. Used by the
     equalizer and the effects, so both read the same. -->
<div class="flex items-center justify-between pr-3">
	<MenuHeading>{title}</MenuHeading>
	{#if current === null}
		<span class="pt-1 text-xs font-semibold text-accent">{customLabel}</span>
	{/if}
</div>
<div class="flex flex-wrap gap-1.5 px-3 py-1">
	{#each presets as preset (preset)}
		<Chip
			pressed={preset === current}
			onclick={() => {
				onselect(preset);
			}}
		>
			{labelOf(preset)}
		</Chip>
	{/each}
</div>
