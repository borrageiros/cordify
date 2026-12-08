<script lang="ts">
	import Icon from './Icon.svelte';
	import type { IconName } from './icons.ts';

	interface Shape {
		/** `fill` takes the full width of its container, as a square, like a cover. */
		size?: 'sm' | 'lg' | 'fill';
		shape?: 'circle' | 'rounded';
	}

	/** A picture, or a letter when there is none. */
	interface ImageAvatar extends Shape {
		src: string | null;
		alt: string;
		/** Shown when there is no image: usually the first letter of a name. */
		fallback: string;
		icon?: undefined;
	}

	/**
	 * An icon in place of a picture, for an action that sits among avatars, such as adding a
	 * server. Decorative: the action's text names it.
	 */
	interface IconAvatar extends Shape {
		icon: IconName;
		src?: undefined;
		alt?: undefined;
		fallback?: undefined;
	}

	type Props = ImageAvatar | IconAvatar;

	let { src = null, alt, fallback, size = 'sm', shape = 'circle', icon }: Props = $props();

	const classes = $derived(
		[
			'flex shrink-0 items-center justify-center overflow-hidden font-semibold text-text-muted',
			// The background is only for a letter or an icon: behind an image it shows through
			// transparent edges.
			src === null ? 'bg-surface-hover' : '',
			{ sm: 'size-8 text-sm', lg: 'size-14 text-lg', fill: 'aspect-square w-full text-4xl' }[size],
			shape === 'circle' ? 'rounded-full' : 'rounded-card'
		].join(' ')
	);
</script>

<span class={classes}>
	{#if icon !== undefined}
		<Icon name={icon} size={size === 'sm' ? 'md' : 'lg'} />
	{:else if src !== null}
		<img {src} {alt} class="size-full object-cover" loading="lazy" />
	{:else}
		<span role="img" aria-label={alt}>{fallback}</span>
	{/if}
</span>
