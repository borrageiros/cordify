<script lang="ts">
	import type { LyricsLine } from '#lib/types/lyrics.ts';
	import { activeLyricsLine } from '#lib/utils/active-lyrics-line.ts';

	interface Props {
		lines: readonly LyricsLine[];
		positionMs: number;
		/** Jumps to a line; the lines are buttons for it. */
		onseek: (positionMs: number) => void;
	}

	let { lines, positionMs, onseek }: Props = $props();

	/** Shown for a pause between lines, which LRC writes as an empty line. */
	const PAUSE = '♪';
	const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

	const active = $derived(activeLyricsLine(lines, positionMs));
	let list: HTMLOListElement | undefined = $state();

	// Keeps the line being sung in the middle of the view, as it changes.
	$effect(() => {
		const line = list?.children.item(active);
		if (line === null || line === undefined) return;
		const behavior = window.matchMedia(REDUCED_MOTION).matches ? 'auto' : 'smooth';
		line.scrollIntoView({ block: 'center', behavior });
	});
</script>

<!-- Sung lines stay bright, the current one is the accent, the rest are muted. -->
<ol bind:this={list} class="flex flex-col gap-3">
	{#each lines as line, index (index)}
		<li>
			<button
				type="button"
				aria-current={index === active ? 'true' : undefined}
				onclick={() => {
					onseek(line.timeMs);
				}}
				class={[
					'cursor-pointer text-left text-2xl font-bold tracking-tight transition-colors sm:text-3xl',
					'rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent',
					index === active ? 'text-accent' : index < active ? 'text-text' : 'text-text-muted',
					'hover:text-text'
				]}
			>
				{line.text === '' ? PAUSE : line.text}
			</button>
		</li>
	{/each}
</ol>
