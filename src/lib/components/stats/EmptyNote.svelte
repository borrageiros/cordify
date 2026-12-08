<script lang="ts">
	interface Props {
		text: string;
	}

	let { text }: Props = $props();
</script>

<!-- What a section shows when it has nothing to list. -->
<p class="rounded-card bg-surface px-4 py-6 text-sm text-text-muted">{text}</p>
