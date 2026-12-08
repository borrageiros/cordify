<script lang="ts">
	import { APP_NAME } from '#lib/brand.ts';
	import RadioTrackList from '#lib/components/radio/RadioTrackList.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const locale = getLocale();

	const title = $derived(
		data.name === null ? locale.t('web.radio.title') : locale.t('radio.name', { name: data.name })
	);
</script>

<svelte:head>
	<title>{title} · {APP_NAME}</title>
</svelte:head>

<!-- A song's or an artist's radio. Its tracks take a few lookups, so they stream in. -->
{#snippet heading(note: string)}
	<section class="flex flex-col gap-1">
		<h1 class="truncate text-3xl font-bold tracking-tight">{title}</h1>
		<p class="text-sm text-text-muted" aria-live="polite">{note}</p>
	</section>
{/snippet}

{#await data.radio}
	{@render heading(locale.t('web.radio.loading'))}
{:then radio}
	{#if 'error' in radio}
		{@render heading(locale.t(`errors.${radio.error.code}`, radio.error.params))}
	{:else}
		<RadioTrackList {title} kind={data.kind} tracks={radio.tracks} />
	{/if}
{/await}
