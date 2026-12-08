<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import type { Snippet } from 'svelte';

	interface Props {
		href: ResolvedPathname;
		name: string;
		/** The cover: an `Avatar` with `size="fill"`. */
		cover: Snippet;
		/** A line under the name, such as what plays in the server. */
		children?: Snippet;
		/** Opens the link in a new tab, for a page outside the app, such as Discord's. */
		opensInNewTab?: boolean;
	}

	let { href, name, cover, children, opensInNewTab = false }: Props = $props();
</script>

<!-- A server as an album tile on the home page: a cover, a name and an optional line. It fills
     its grid cell, so a tile without that line is as tall as the rest of its row. -->
<a
	{href}
	target={opensInNewTab ? '_blank' : undefined}
	rel={opensInNewTab ? 'noopener noreferrer' : undefined}
	class="flex h-full flex-col gap-3 rounded-card bg-surface p-3 transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-accent"
>
	{@render cover()}
	<span class="flex min-w-0 flex-col gap-1 px-1 pb-1">
		<span class="truncate font-semibold">{name}</span>
		{@render children?.()}
	</span>
</a>
