<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Right-aligned with tabular figures, for counts. */
		numeric?: boolean;
		children: Snippet;
	}

	let { numeric = false, children }: Props = $props();
</script>

<td class={['px-4 py-2', numeric ? 'text-right tabular-nums' : 'max-w-64 truncate']}>
	{@render children()}
</td>
