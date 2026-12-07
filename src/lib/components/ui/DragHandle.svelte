<script lang="ts">
	import Icon from './Icon.svelte';

	interface Props {
		/** Accessible name; should say that the arrow keys move the item too. */
		label: string;
		/** Pointer pressed on the handle, at viewport `y`. */
		onstart: (y: number) => void;
		/** Pointer moved while dragging. */
		onmove: (y: number) => void;
		/** Pointer released: `dropped` is false when the browser cancelled the drag. */
		onend: (dropped: boolean) => void;
		/** Arrow keys: -1 to move up, 1 to move down. */
		onstep: (delta: -1 | 1) => void;
	}

	let { label, onstart, onmove, onend, onstep }: Props = $props();
	let dragging = $state(false);

	function finish(dropped: boolean): void {
		if (!dragging) return;
		dragging = false;
		onend(dropped);
	}
</script>

<!-- Drags with mouse, touch or pen (the pointer is captured, so it keeps following outside the
     handle), and moves with the arrow keys for keyboard users. -->
<button
	type="button"
	aria-label={label}
	title={label}
	class={[
		'flex shrink-0 touch-none items-center justify-center rounded-full p-1 text-text-muted transition-colors',
		'hover:text-text focus-visible:outline-2 focus-visible:outline-accent',
		dragging ? 'cursor-grabbing' : 'cursor-grab'
	]}
	onpointerdown={(event) => {
		if (event.button !== 0) return;
		event.preventDefault();
		event.currentTarget.setPointerCapture(event.pointerId);
		dragging = true;
		onstart(event.clientY);
	}}
	onpointermove={(event) => {
		if (dragging) onmove(event.clientY);
	}}
	onpointerup={() => {
		finish(true);
	}}
	onpointercancel={() => {
		finish(false);
	}}
	onkeydown={(event) => {
		if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
		event.preventDefault();
		onstep(event.key === 'ArrowUp' ? -1 : 1);
	}}
>
	<Icon name="grip" size="sm" />
</button>
