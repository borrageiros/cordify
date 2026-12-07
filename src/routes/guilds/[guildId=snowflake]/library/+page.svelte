<script lang="ts">
	import { page } from '$app/state';
	import { APP_NAME } from '#lib/brand.ts';
	import LibraryNav from '#lib/components/library/LibraryNav.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const locale = getLocale();
</script>

<svelte:head>
	<title>{locale.t('web.library.title')} · {APP_NAME}</title>
</svelte:head>

<!-- On large screens the library is in the sidebar; this page is for small ones. -->
<LibraryNav guildId={data.guild.id} view={data.library} currentPath={page.url.pathname} />
