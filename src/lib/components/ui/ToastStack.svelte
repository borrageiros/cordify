<script lang="ts">
	interface Toast {
		readonly id: number;
		readonly text: string;
	}

	interface Props {
		/** Oldest first; the caller decides how long each one stays. */
		toasts: readonly Toast[];
	}

	let { toasts }: Props = $props();
</script>

<!-- Short messages stacked above the bottom edge of the element it is placed in (positioned by
     the caller), such as the player bar. Screen readers announce each new one. -->
<div
	role="status"
	aria-live="polite"
	class="pointer-events-none absolute right-0 bottom-full z-30 mb-4 flex w-80 max-w-full flex-col gap-2"
>
	{#each toasts as toast (toast.id)}
		<p class="animate-toast-in rounded-card bg-surface-hover px-4 py-3 text-sm shadow-lg">
			{toast.text}
		</p>
	{/each}
</div>
