<script lang="ts">
	interface Props {
		/** Hangs the bars from the top, to frame content from below. */
		mirrored?: boolean;
	}

	let { mirrored = false }: Props = $props();

	const BAR_COUNT = 28;
	/** Shortest beat of a bar, in seconds; each bar adds a little so they never line up. */
	const BASE_BEAT_S = 0.7;
	const BEAT_STEP_S = 0.09;
	/** Spreads bars over this many beat lengths and start offsets, in a fixed order. */
	const VARIETY = 7;

	// Fixed per index rather than random, so the server and the browser render the same bars.
	const bars = $derived(
		Array.from({ length: BAR_COUNT }, (_, index) => {
			const step = (index * 3 + (mirrored ? 2 : 0)) % VARIETY;
			return {
				duration: `${(BASE_BEAT_S + step * BEAT_STEP_S).toFixed(2)}s`,
				delay: `${(-step * BEAT_STEP_S * 2).toFixed(2)}s`,
				// Resting height when motion is reduced.
				rest: (0.25 + (step / VARIETY) * 0.75).toFixed(2)
			};
		})
	);
</script>

<!-- Decorative. -->
<div
	aria-hidden="true"
	class={['flex h-24 w-full max-w-xl gap-1.5', mirrored ? 'items-start' : 'items-end']}
>
	{#each bars as bar, index (index)}
		<span
			class={[
				'h-full flex-1 rounded-pill bg-accent motion-safe:animate-equalizer',
				mirrored ? 'origin-top opacity-15' : 'origin-bottom opacity-60'
			]}
			style:transform={`scaleY(${bar.rest})`}
			style:animation-duration={bar.duration}
			style:animation-delay={bar.delay}
		></span>
	{/each}
</div>
