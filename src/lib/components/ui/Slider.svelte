<script lang="ts">
	interface Props {
		value: number;
		/** Lowest value; 0 unless the range goes below it, as an equalizer band does. */
		min?: number;
		max: number;
		label: string;
		/** Called once the user releases the thumb, not on every move. */
		onchange: (value: number) => void;
		/** Human-readable value for screen readers, such as "1:23". */
		valueText?: string;
		disabled?: boolean;
		step?: number;
		/**
		 * Shows the value above the thumb, formatted with this, while the slider is hovered,
		 * focused or dragged. It follows the thumb as it moves.
		 */
		tooltip?: (value: number) => string;
	}

	let {
		value,
		min = 0,
		max,
		label,
		onchange,
		valueText,
		disabled = false,
		step = 1,
		tooltip
	}: Props = $props();

	/** Width of the browser's default range thumb, to centre the tooltip over it. */
	const THUMB_WIDTH_PX = 16;

	/** Value while dragging, so live updates do not fight the user's hand. */
	let dragging: number | null = $state(null);
	const shown = $derived(dragging ?? value);
	const percent = $derived(max > min ? ((shown - min) / (max - min)) * 100 : 0);
	// The thumb's centre travels from half a thumb in from the left edge to half a thumb in
	// from the right one, not across the whole track.
	const tooltipLeft = $derived(
		`calc(${String(percent)}% + ${String((0.5 - percent / 100) * THUMB_WIDTH_PX)}px)`
	);
</script>

<div class="group relative flex w-full items-center">
	{#if tooltip !== undefined && !disabled}
		<!-- Decorative: screen readers get the value from `aria-valuetext`. -->
		<span
			aria-hidden="true"
			class="pointer-events-none absolute bottom-full mb-2 -translate-x-1/2 rounded-md bg-surface-hover px-2 py-1 text-xs font-semibold text-text tabular-nums opacity-0 shadow-lg transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 group-active:opacity-100"
			style:left={tooltipLeft}
		>
			{tooltip(shown)}
		</span>
	{/if}
	<input
		type="range"
		class="h-1 w-full cursor-pointer appearance-none rounded-pill bg-border accent-text disabled:cursor-default"
		style:background={`linear-gradient(to right, var(--color-text) ${String(percent)}%, var(--color-border) ${String(percent)}%)`}
		{min}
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
</div>
