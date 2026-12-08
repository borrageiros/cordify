<script lang="ts">
	import type { Snippet } from 'svelte';
	import Button from './Button.svelte';
	import IconButton from './IconButton.svelte';
	import type { IconName } from './icons.ts';

	interface Common {
		/** Accessible name of the panel, and of an icon trigger. */
		label: string;
		/** The panel; `close` closes it, for items that finish what the user came for. */
		children: Snippet<[close: () => void]>;
		/** `up` for a button at the bottom of the screen, such as the sidebar's. */
		placement?: 'up' | 'down';
		/** A wider panel, for content such as sliders that a menu's width would cramp. */
		wide?: boolean;
	}

	/** Opened by a full-width row, as the profile menu is. */
	interface RowTrigger extends Common {
		/** Contents of the button that opens the panel. */
		trigger: Snippet;
		icon?: undefined;
	}

	/** Opened by an icon button, as player controls are. */
	interface IconTrigger extends Common {
		icon: IconName;
		trigger?: undefined;
	}

	type Props = RowTrigger | IconTrigger;

	let { trigger, icon, label, children, placement = 'down', wide = false }: Props = $props();
	const panelId = $props.id();
	let open = $state(false);
	let root: HTMLDivElement | undefined = $state();

	function close(): void {
		open = false;
	}

	function toggle(): void {
		open = !open;
	}

	// Closes on a click outside, on Escape and when the focus leaves, like a native menu.
	$effect(() => {
		if (!open || root === undefined) return;
		const container = root;
		const onPointerDown = (event: PointerEvent): void => {
			if (event.target instanceof Node && !container.contains(event.target)) close();
		};
		const onKeyDown = (event: KeyboardEvent): void => {
			if (event.key !== 'Escape') return;
			close();
			container.querySelector('button')?.focus();
		};
		const onFocusOut = (event: FocusEvent): void => {
			if (event.relatedTarget instanceof Node && !container.contains(event.relatedTarget)) close();
		};
		window.addEventListener('pointerdown', onPointerDown);
		window.addEventListener('keydown', onKeyDown);
		container.addEventListener('focusout', onFocusOut);
		return () => {
			window.removeEventListener('pointerdown', onPointerDown);
			window.removeEventListener('keydown', onKeyDown);
			container.removeEventListener('focusout', onFocusOut);
		};
	});
</script>

<div bind:this={root} class={['relative', icon === undefined && 'w-full']}>
	{#if icon !== undefined}
		<IconButton {icon} {label} expanded={open} controls={panelId} onclick={toggle} />
	{:else if trigger !== undefined}
		<Button variant="row" expanded={open} controls={panelId} onclick={toggle}>
			{@render trigger()}
		</Button>
	{/if}
	{#if open}
		<div
			id={panelId}
			role="group"
			aria-label={label}
			class={[
				'absolute right-0 z-20 flex flex-col gap-1 rounded-card bg-surface p-2 shadow-lg',
				wide ? 'w-80' : 'w-56',
				placement === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'
			]}
		>
			{@render children(close)}
		</div>
	{/if}
</div>
