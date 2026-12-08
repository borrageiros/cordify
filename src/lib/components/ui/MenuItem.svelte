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
	}

	let { icon, label, onclick, danger = false }: Props = $props();
</script>

<!-- One action of a dropdown menu: an icon and its text. -->
<Button variant="row" {onclick} {danger}>
	<span class="flex min-w-0 items-center gap-3">
		<span class="shrink-0"><Icon name={icon} size="sm" /></span>
		<span class="truncate">{label}</span>
	</span>
</Button>
