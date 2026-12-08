<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import type { Snippet } from 'svelte';

	interface Props {
		href: ResolvedPathname;
		name: string;
		/** An `Avatar` of the default size. */
		avatar: Snippet;
		/** Whether it is the server of the open page. */
		isActive?: boolean;
		/** Icon only, with the name as its label and tooltip. */
		compact?: boolean;
		/** Opens the link in a new tab, for a page outside the app, such as Discord's. */
		opensInNewTab?: boolean;
	}

	let {
		href,
		name,
		avatar,
		isActive = false,
		compact = false,
		opensInNewTab = false
	}: Props = $props();
</script>

<!-- One entry of the sidebar's server list. -->
<a
	{href}
	target={opensInNewTab ? '_blank' : undefined}
	rel={opensInNewTab ? 'noopener noreferrer' : undefined}
	aria-current={isActive ? 'page' : undefined}
	aria-label={compact ? name : undefined}
	title={compact ? name : undefined}
	class={[
		'flex items-center gap-3 rounded-card text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent',
		compact ? 'p-0.5' : 'px-3 py-2',
		isActive
			? compact
				? 'outline-2 outline-accent'
				: 'bg-surface-hover text-text'
			: 'text-text-muted hover:bg-surface hover:text-text'
	]}
>
	{@render avatar()}
	{#if !compact}
		<span class="truncate font-medium">{name}</span>
	{/if}
</a>
