<script lang="ts">
	import Icon from './Icon.svelte';

	interface Props {
		src: string | null;
		alt: string;
		/** `fill` takes the full width of its container, as a square. */
		size?: 'sm' | 'md' | 'xl' | 'fill';
	}

	let { src, alt, size = 'sm' }: Props = $props();

	const sizeClass = $derived(
		{
			sm: 'size-10 rounded-md',
			md: 'size-14 rounded-md',
			xl: 'size-48 rounded-card sm:size-64',
			fill: 'aspect-square w-full rounded-md'
		}[size]
	);
</script>

<!-- Square cover art, with a music note when the track has none. -->
<span
	class="flex shrink-0 items-center justify-center overflow-hidden bg-surface-hover text-text-muted shadow-lg {sizeClass}"
>
	{#if src !== null}
		<img {src} {alt} class="size-full object-cover" loading="lazy" />
	{:else}
		<span role="img" aria-label={alt}>
			<Icon name="music" size={size === 'sm' || size === 'md' ? 'md' : 'lg'} />
		</span>
	{/if}
</span>
