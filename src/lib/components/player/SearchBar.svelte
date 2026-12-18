<script lang="ts">
	import { navigating } from '$app/state';
	import type { ResolvedPathname } from '$app/types';
	import { SEARCH_INPUT_ID } from './search-input.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import LoadingWave from '#lib/components/ui/LoadingWave.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { MAX_QUERY_LENGTH, SEARCH_QUERY_PARAM } from '#lib/types/player-actions.ts';

	interface Props {
		/** The search page. Submitting navigates there, so results have their own URL. */
		action: ResolvedPathname;
		/** The current search, to show it in the field on the results page. */
		query: string;
	}

	let { action, query }: Props = $props();
	const locale = getLocale();
	/** The results page searches before it shows, so the wait shows here, where it started. */
	const isSearching = $derived(navigating.to?.url.pathname === action);
</script>

<!-- A GET form: SvelteKit turns its submission into a client-side navigation. -->
<form
	method="GET"
	aria-busy={isSearching}
	{action}
	role="search"
	class="flex items-center gap-3 rounded-pill bg-surface px-4 py-2.5 transition-colors focus-within:bg-surface-hover focus-within:outline-2 focus-within:outline-text hover:bg-surface-hover"
>
	{#if isSearching}
		<span class="flex text-accent"><LoadingWave size="md" /></span>
	{:else}
		<span class="text-text-muted"><Icon name="search" /></span>
	{/if}
	<input
		id={SEARCH_INPUT_ID}
		type="search"
		name={SEARCH_QUERY_PARAM}
		value={query}
		required
		class="min-w-0 flex-1 bg-transparent outline-none placeholder:text-text-muted"
		placeholder={locale.t('web.search.label')}
		aria-label={locale.t('web.search.label')}
		maxlength={MAX_QUERY_LENGTH}
	/>
</form>
