<script lang="ts">
	interface Tile {
		readonly key: string;
		readonly label: string;
		/** Already formatted. */
		readonly value: string;
		/** A short note under the value, such as why it is approximate. */
		readonly note?: string;
	}

	interface Props {
		tiles: readonly Tile[];
	}

	let { tiles }: Props = $props();
</script>

<!-- The headline numbers, as tiles: a label and one big value each. -->
<dl class="grid grid-cols-2 gap-3 @xl:grid-cols-3 @2xl:grid-cols-4 @4xl:grid-cols-6">
	{#each tiles as tile (tile.key)}
		<div class="flex flex-col gap-1 rounded-card bg-surface p-4">
			<dt class="text-xs text-text-muted">{tile.label}</dt>
			<dd class="text-2xl font-bold tabular-nums">{tile.value}</dd>
			{#if tile.note !== undefined}
				<dd class="text-xs text-text-muted">{tile.note}</dd>
			{/if}
		</div>
	{/each}
</dl>
