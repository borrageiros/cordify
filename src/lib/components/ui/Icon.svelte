<script lang="ts">
	import { ICONS, type IconName } from './icons.ts';

	interface Props {
		name: IconName;
		size?: 'sm' | 'md' | 'lg';
	}

	let { name, size = 'md' }: Props = $props();
	const icon = $derived(ICONS[name]);
	const sizeClass = $derived({ sm: 'size-4', md: 'size-5', lg: 'size-7' }[size]);
</script>

<svg
	viewBox="0 0 24 24"
	class={sizeClass}
	aria-hidden="true"
	fill={icon.filled ? 'currentColor' : 'none'}
	stroke={icon.filled ? 'none' : 'currentColor'}
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
>
	<path d={icon.d} />
</svg>
