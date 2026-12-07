<script lang="ts">
	import type { Snippet } from 'svelte';
	import Button from './Button.svelte';

	interface Props {
		/** Contents of the button that opens the panel. */
		trigger: Snippet;
		/** Accessible name of the panel. */
		label: string;
		/** The panel; `close` closes it, for items that finish what the user came for. */
		children: Snippet<[close: () => void]>;
		/** `up` for a button at the bottom of the screen, such as the sidebar's. */
		placement?: 'up' | 'down';
	}

	let { trigger, label, children, placement = 'down' }: Props = $props();
	const panelId = $props.id();
	let open = $state(false);
	let root: HTMLDivElement | undefined = $state();

	function close(): void {
		open = false;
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

<div bind:this={root} class="relative w-full">
	<Button
		variant="row"
		expanded={open}
		controls={panelId}
		onclick={() => {
			open = !open;
		}}
	>
		{@render trigger()}
	</Button>
	{#if open}
		<div
			id={panelId}
			role="group"
			aria-label={label}
			class={[
				'absolute right-0 z-20 flex w-56 flex-col gap-1 rounded-card bg-surface p-2 shadow-lg',
				placement === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'
			]}
		>
			{@render children(close)}
		</div>
	{/if}
</div>
