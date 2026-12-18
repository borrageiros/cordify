<script lang="ts">
	import LoadingWave from './LoadingWave.svelte';

	interface Props {
		/** What is loading, such as "Looking for the lyrics…". */
		message: string;
		/** `sm` for a note under a heading or beside it. */
		size?: 'sm' | 'md';
	}

	let { message, size = 'md' }: Props = $props();
</script>

<!-- A wait the person should know about, announced politely to screen readers. -->
<p
	aria-live="polite"
	class={['flex items-center gap-2 text-text-muted', size === 'sm' ? 'text-sm' : 'text-base']}
>
	<span class="flex text-accent"><LoadingWave /></span>
	{message}
</p>
