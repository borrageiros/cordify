<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import Icon from './Icon.svelte';
	import type { IconName } from './icons.ts';

	interface Props {
		href: ResolvedPathname;
		icon: IconName;
		/** Accessible name: icon-only links have no visible text. */
		label: string;
		/** Only on small screens, where the sidebar that links to the same page is hidden. */
		smallOnly?: boolean;
		/** Marks the link as the page being shown, in the accent color. */
		current?: boolean;
	}

	let { href, icon, label, smallOnly = false, current = false }: Props = $props();
</script>

<!-- A round icon-only link, the counterpart of IconButton for navigation. -->
<!-- The type of `href` already requires a resolved path. -->
<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
<a
	{href}
	class={[
		'rounded-full p-2 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-accent',
		current ? 'text-accent' : 'text-text-muted hover:text-text',
		smallOnly && 'lg:hidden'
	]}
	aria-label={label}
	aria-current={current ? 'page' : undefined}
	title={label}
>
	<Icon name={icon} />
</a>
