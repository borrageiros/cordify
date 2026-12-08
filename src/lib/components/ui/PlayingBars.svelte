<script lang="ts">
	interface Props {
		/** Moving while music plays; still, at different heights, while paused. */
		isPlaying: boolean;
	}

	let { isPlaying }: Props = $props();

	/** Beat of each bar, in seconds, and its height when still. Fixed, so SSR matches. */
	const BARS = [
		{ duration: '0.8s', delay: '-0.3s', rest: 0.5 },
		{ duration: '0.6s', delay: '-0.1s', rest: 0.9 },
		{ duration: '0.9s', delay: '-0.5s', rest: 0.35 }
	] as const;
</script>

<!-- Decorative: the text next to it says whether music is playing. Takes the text color. -->
<span aria-hidden="true" class="flex h-3.5 w-3.5 items-end gap-0.5">
	{#each BARS as bar, index (index)}
		<span
			class={[
				'h-full flex-1 origin-bottom rounded-pill bg-current',
				isPlaying && 'motion-safe:animate-equalizer'
			]}
			style:transform={`scaleY(${String(bar.rest)})`}
			style:animation-duration={bar.duration}
			style:animation-delay={bar.delay}
		></span>
	{/each}
</span>
