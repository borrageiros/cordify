<script lang="ts">
	interface Props {
		src: string | null;
		alt: string;
		/** Shown when there is no image: usually the first letter of a name. */
		fallback: string;
		size?: 'sm' | 'lg';
		shape?: 'circle' | 'rounded';
	}

	let { src, alt, fallback, size = 'sm', shape = 'circle' }: Props = $props();

	const classes = $derived(
		[
			'flex shrink-0 items-center justify-center overflow-hidden font-semibold text-text-muted',
			// The background is only for the letter: behind an image it shows through transparent edges.
			src === null ? 'bg-surface-hover' : '',
			size === 'sm' ? 'size-8 text-sm' : 'size-14 text-lg',
			shape === 'circle' ? 'rounded-full' : 'rounded-card'
		].join(' ')
	);
</script>

<span class={classes}>
	{#if src !== null}
		<img {src} {alt} class="size-full object-cover" loading="lazy" />
	{:else}
		<span role="img" aria-label={alt}>{fallback}</span>
	{/if}
</span>
