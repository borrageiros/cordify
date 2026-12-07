<script lang="ts">
	interface Props {
		value: number;
		max: number;
		label: string;
		/** Called once the user releases the thumb, not on every move. */
		onchange: (value: number) => void;
		/** Human-readable value for screen readers, such as "1:23". */
		valueText?: string;
		disabled?: boolean;
		step?: number;
	}

	let { value, max, label, onchange, valueText, disabled = false, step = 1 }: Props = $props();

	/** Value while dragging, so live updates do not fight the user's hand. */
	let dragging: number | null = $state(null);
	const shown = $derived(dragging ?? value);
	const percent = $derived(max > 0 ? (shown / max) * 100 : 0);
</script>

<input
	type="range"
	class="h-1 w-full cursor-pointer appearance-none rounded-pill bg-border accent-text disabled:cursor-default"
	style:background={`linear-gradient(to right, var(--color-text) ${String(percent)}%, var(--color-border) ${String(percent)}%)`}
	min="0"
	{max}
	{step}
	value={shown}
	aria-label={label}
	aria-valuetext={valueText}
	{disabled}
	oninput={(event) => {
		dragging = event.currentTarget.valueAsNumber;
	}}
	onchange={(event) => {
		dragging = null;
		onchange(event.currentTarget.valueAsNumber);
	}}
/>
