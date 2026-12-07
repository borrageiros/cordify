<script lang="ts">
	interface Props {
		message: string;
	}

	let { message }: Props = $props();
</script>

<p
	role="alert"
	class="rounded-card border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-text"
>
	{message}
</p>
