<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Column {
		readonly label: string;
		/** Right-aligned, for counts. */
		readonly numeric?: boolean;
	}

	interface Props {
		columns: readonly Column[];
		/** The `<tr>` rows, with a cell per column; use `StatsCell` for them. */
		children: Snippet;
	}

	let { columns, children }: Props = $props();
</script>

<!-- A table of a stats page. Scrolls sideways on narrow screens instead of squeezing. -->
<div class="overflow-x-auto rounded-card bg-surface">
	<table class="w-full text-left text-sm">
		<thead class="text-xs text-text-muted">
			<tr>
				{#each columns as column (column.label)}
					<th class={['px-4 py-3 font-semibold whitespace-nowrap', column.numeric && 'text-right']}>
						{column.label}
					</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{@render children()}
		</tbody>
	</table>
</div>
