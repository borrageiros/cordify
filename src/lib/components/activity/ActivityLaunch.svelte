<script lang="ts">
	import { APP_NAME } from '#lib/brand.ts';
	import Equalizer from '#lib/components/auth/Equalizer.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';

	interface Props {
		/** Connecting to Discord and signing in, or failed to. */
		status: 'starting' | 'failed';
		onretry: () => void;
	}

	let { status, onretry }: Props = $props();
	const locale = getLocale();
</script>

<!-- What the Activity shows while it connects to Discord, before the guild's page. -->
<section class="flex flex-1 flex-col items-center justify-center gap-6 py-16 text-center">
	<Equalizer />
	<h1 class="text-3xl font-bold tracking-tight">{APP_NAME}</h1>
	{#if status === 'starting'}
		<p role="status" class="text-text-muted">
			{locale.t('web.activity.starting', { app: APP_NAME })}
		</p>
	{:else}
		<Alert message={locale.t('web.activity.failed', { app: APP_NAME })} />
		<Button onclick={onretry}>{locale.t('web.activity.retry')}</Button>
	{/if}
</section>
