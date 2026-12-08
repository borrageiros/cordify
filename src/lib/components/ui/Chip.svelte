<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Whether it is the selected option of its group. */
		pressed: boolean;
		onclick: () => void;
		children: Snippet;
	}

	let { pressed, onclick, children }: Props = $props();
</script>

<!-- A small rounded option, as in a row of presets: the selected one is filled with the accent. -->
<button
	type="button"
	aria-pressed={pressed}
	{onclick}
	class={[
		'cursor-pointer rounded-pill px-3 py-1 text-xs font-semibold transition-colors',
		'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
		pressed ? 'bg-accent text-on-accent' : 'bg-surface-hover text-text-muted hover:text-text'
	]}
>
	{@render children()}
</button>
