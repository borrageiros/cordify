<script lang="ts">
	interface Props {
		/** `sm` sits in a line of small text or a button; `md` takes the place of an icon. */
		size?: 'sm' | 'md';
	}

	let { size = 'sm' }: Props = $props();

	/** Start of each bar's beat, in seconds, and its height when still. Fixed, so SSR matches. */
	const BARS = [
		{ delay: '0s', rest: 0.3 },
		{ delay: '0.1s', rest: 0.6 },
		{ delay: '0.2s', rest: 1 },
		{ delay: '0.3s', rest: 0.6 },
		{ delay: '0.4s', rest: 0.3 }
	] as const;

	const SIZE_CLASSES = { sm: 'h-3.5 gap-px', md: 'h-5 gap-0.5' } as const;
</script>

<!-- Waiting for an answer. Decorative: the text next to it says what is loading. Takes the text
     color. With reduced motion it stays still, as a small wave. -->
<span aria-hidden="true" class={['inline-flex shrink-0 items-center', SIZE_CLASSES[size]]}>
	{#each BARS as bar, index (index)}
		<span
			class="h-full w-0.5 rounded-pill bg-current motion-safe:animate-wave"
			style:transform={`scaleY(${String(bar.rest)})`}
			style:animation-delay={bar.delay}
		></span>
	{/each}
</span>
