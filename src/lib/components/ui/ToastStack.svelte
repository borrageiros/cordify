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

<!-- Short messages in a corner, above the player bar. Screen readers announce each new one. -->
<div
	role="status"
	aria-live="polite"
	class="pointer-events-none fixed right-4 bottom-36 z-30 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2 lg:bottom-28"
>
	{#each toasts as toast (toast.id)}
		<p class="animate-toast-in rounded-card bg-surface-hover px-4 py-3 text-sm shadow-lg">
			{toast.text}
		</p>
	{/each}
</div>
