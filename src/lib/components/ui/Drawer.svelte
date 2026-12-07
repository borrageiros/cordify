<script lang="ts">
	import type { Snippet } from 'svelte';
	import IconButton from './IconButton.svelte';

	interface Props {
		open: boolean;
		/** Accessible name of the drawer. */
		label: string;
		/** Accessible name of the close button. */
		closeLabel: string;
		onclose: () => void;
		children: Snippet;
	}

	let { open, label, closeLabel, onclose, children }: Props = $props();
	let dialog: HTMLDialogElement | undefined = $state();

	// A modal <dialog> traps focus and closes on Escape by itself.
	$effect(() => {
		if (dialog === undefined) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	});
</script>

<dialog
	bind:this={dialog}
	aria-label={label}
	class="m-0 ml-auto h-dvh max-h-none w-full max-w-md overflow-y-auto bg-bg p-4 text-text backdrop:bg-sidebar/80 sm:p-6"
	{onclose}
>
	<div class="flex justify-end">
		<IconButton icon="close" label={closeLabel} onclick={onclose} />
	</div>
	{@render children()}
</dialog>
