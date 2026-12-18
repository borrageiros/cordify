<script lang="ts">
	import Button from './Button.svelte';
	import Icon from './Icon.svelte';
	import type { IconName } from './icons.ts';

	interface Props {
		icon: IconName;
		label: string;
		onclick: () => void;
		/** Red on hover, for actions that remove something. */
		danger?: boolean;
		/** The setting's current value, shown at the end of the row, such as a preset's name. */
		value?: string | undefined;
		/** Ends the row with an arrow: it opens a panel of its own instead of acting. */
		opensPanel?: boolean;
		/** Makes it an on/off setting, with a switch at the end of the row. */
		checked?: boolean | undefined;
	}

	let {
		icon,
		label,
		onclick,
		danger = false,
		value,
		opensPanel = false,
		checked
	}: Props = $props();
</script>

<!-- One action of a dropdown menu: an icon and its text, and what the setting is set to. -->
<Button variant="row" {onclick} {danger} pressed={checked}>
	<span class="flex min-w-0 items-center gap-3">
		<span class="shrink-0"><Icon name={icon} size="sm" /></span>
		<span class="truncate">{label}</span>
	</span>
	<span class="flex shrink-0 items-center gap-1 text-text-muted">
		{#if value !== undefined}
			<span class="text-xs tabular-nums">{value}</span>
		{/if}
		{#if checked !== undefined}
			<!-- The switch only shows the state: the whole row is the toggle. -->
			<span
				aria-hidden="true"
				class={[
					'flex h-5 w-9 items-center rounded-pill p-0.5 transition-colors',
					checked ? 'justify-end bg-accent' : 'justify-start bg-surface-hover'
				]}
			>
				<span class="size-4 rounded-full bg-text"></span>
			</span>
		{/if}
		{#if opensPanel}
			<Icon name="chevronRight" size="sm" />
		{/if}
	</span>
</Button>
