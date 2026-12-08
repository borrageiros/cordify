<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		children: Snippet;
	}

	let { title, children }: Props = $props();
</script>

<!-- One block of a stats page: a title, then its table, list or chart. -->
<section class="flex min-w-0 flex-col gap-3">
	<h2 class="text-lg font-bold tracking-tight">{title}</h2>
	{@render children()}
</section>
