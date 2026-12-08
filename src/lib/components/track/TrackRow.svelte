<script lang="ts">
	import type { Snippet } from 'svelte';
	import TrackSummary from '#lib/components/player/TrackSummary.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { Track } from '#lib/types/player.ts';
	import { formatDuration } from '#lib/utils/format-duration.ts';

	interface Props {
		track: Track;
		/** 1-based number shown at the start, as in a list. */
		number?: number;
		/** Extra text before the duration, such as who added it. */
		detail?: string;
		/** Always visible at the start, such as a drag handle. */
		leading?: Snippet;
		/** Buttons at the end, shown on hover or focus on larger screens. */
		actions?: Snippet;
		/** Makes the whole row a button, such as "add to the queue", named by `selectLabel`. */
		onselect?: () => void;
		selectLabel?: string;
	}

	let { track, number, detail, leading, actions, onselect, selectLabel }: Props = $props();
	const locale = getLocale();
</script>

<!-- A clickable row is a button stretched under its content; the actions sit above it, so no
     button is nested in another. -->
<div class="group relative flex items-center gap-3 rounded-card px-3 py-2 hover:bg-surface-hover">
	{#if onselect !== undefined}
		<button
			type="button"
			class="absolute inset-0 cursor-pointer rounded-card focus-visible:outline-2 focus-visible:outline-accent"
			aria-label={selectLabel}
			title={selectLabel}
			onclick={onselect}
		></button>
	{/if}
	{@render leading?.()}
	{#if number !== undefined}
		<span class="w-6 text-right text-sm text-text-muted tabular-nums">{number}</span>
	{/if}
	<div class="min-w-0 flex-1"><TrackSummary {track} /></div>
	{#if detail !== undefined}
		<span class="hidden w-32 truncate text-xs text-text-muted md:inline">{detail}</span>
	{/if}
	<span class="text-xs text-text-muted tabular-nums">
		{track.isStream ? locale.t('web.player.live') : formatDuration(track.durationMs)}
	</span>
	{#if actions !== undefined}
		<div
			class="relative flex opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
		>
			{@render actions()}
		</div>
	{/if}
</div>
