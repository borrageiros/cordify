<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
	}

	let { children }: Props = $props();
</script>

<!-- Title of a group of options inside a menu, such as the language or the theme. -->
<p class="px-3 pt-1 text-xs font-semibold tracking-widest text-text-muted uppercase">
	{@render children()}
</p>
