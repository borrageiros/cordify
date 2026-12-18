<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
		/** `row` is a full-width, left-aligned list item, as in a menu. */
		variant?: 'primary' | 'ghost' | 'row';
		/** Renders a link styled as a button. Pass it through `resolve()` from `$app/paths`. */
		href?: ResolvedPathname;
		/** Opens the link in a new tab, for a page outside the app, such as Discord's. */
		opensInNewTab?: boolean;
		type?: 'button' | 'submit';
		onclick?: () => void;
		/** Red on hover, for actions that end something, such as signing out. */
		danger?: boolean;
		/** Marks the selected option of a group, such as the current language. */
		current?: boolean;
		/** Makes it a toggle (`aria-pressed`), for a setting that is on or off. */
		pressed?: boolean | undefined;
		/** For a button that opens a panel: whether it is open, and the panel's id. */
		expanded?: boolean;
		controls?: string;
	}

	let {
		children,
		variant = 'primary',
		href,
		opensInNewTab = false,
		type = 'button',
		onclick,
		danger = false,
		current,
		pressed,
		expanded,
		controls
	}: Props = $props();

	const VARIANT_CLASSES = {
		primary:
			'justify-center rounded-pill px-5 py-2.5 text-sm font-semibold bg-accent text-on-accent hover:bg-accent-hover',
		ghost: 'justify-center rounded-pill px-5 py-2.5 text-sm font-semibold text-text-muted',
		row: 'w-full justify-between rounded-card px-3 py-2 text-left text-sm'
	} as const;

	/** Hover of the variants without a fill of their own. */
	const HOVER_CLASSES = {
		plain: 'hover:bg-surface-hover hover:text-text',
		danger: 'hover:bg-danger/15 hover:text-danger'
	} as const;

	const classes = $derived(
		[
			'inline-flex cursor-pointer items-center gap-2 transition-colors',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
			VARIANT_CLASSES[variant],
			variant === 'primary' ? '' : HOVER_CLASSES[danger ? 'danger' : 'plain']
		].join(' ')
	);
</script>

{#if href !== undefined}
	<!-- The type of `href` already requires a resolved path. -->
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a
		{href}
		class={classes}
		{onclick}
		target={opensInNewTab ? '_blank' : undefined}
		rel={opensInNewTab ? 'noopener noreferrer' : undefined}
	>
		{@render children()}
	</a>
{:else}
	<button
		{type}
		{onclick}
		class={classes}
		aria-current={current === true ? 'true' : undefined}
		aria-pressed={pressed}
		aria-expanded={expanded}
		aria-controls={controls}
	>
		{@render children()}
	</button>
{/if}
