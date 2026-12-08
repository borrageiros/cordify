<script lang="ts">
	import Icon from './Icon.svelte';
	import type { IconName } from './icons.ts';

	interface Props {
		icon: IconName;
		/** Accessible name: icon-only buttons have no visible text. */
		label: string;
		onclick: () => void;
		/** Makes it a toggle (`aria-pressed`), highlighted when on. Leave out for plain buttons. */
		active?: boolean | undefined;
		/** Accent color, as `active`, but not a toggle: for a menu button whose setting is on. */
		highlighted?: boolean;
		disabled?: boolean;
		/** `primary` is the main control (play); `accent` stands out on artwork. */
		variant?: 'plain' | 'primary' | 'accent';
		size?: 'sm' | 'md' | 'lg';
		/** Red on hover, for actions that end something, such as disconnecting the bot. */
		danger?: boolean;
		/** For a button that opens a panel: whether it is open, and the panel's id. */
		expanded?: boolean;
		controls?: string;
	}

	let {
		icon,
		label,
		onclick,
		active,
		highlighted = false,
		disabled = false,
		variant = 'plain',
		size = 'md',
		danger = false,
		expanded,
		controls
	}: Props = $props();

	const classes = $derived(
		[
			'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors disabled:cursor-default disabled:opacity-40',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
			size === 'lg' ? 'size-12' : size === 'sm' ? 'size-8' : 'size-10',
			variant === 'primary'
				? 'bg-text text-bg hover:scale-105'
				: variant === 'accent'
					? 'bg-accent text-on-accent shadow-lg hover:scale-105 hover:bg-accent-hover'
					: danger
						? 'text-text-muted hover:bg-danger/15 hover:text-danger'
						: active === true || highlighted
							? 'text-accent hover:bg-surface-hover'
							: 'text-text-muted hover:bg-surface-hover hover:text-text'
		].join(' ')
	);
</script>

<button
	type="button"
	class={classes}
	aria-label={label}
	title={label}
	aria-pressed={active}
	aria-expanded={expanded}
	aria-controls={controls}
	{disabled}
	{onclick}
>
	<Icon name={icon} size={size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'md'} />
</button>
