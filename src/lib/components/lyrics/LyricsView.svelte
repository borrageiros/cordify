<script lang="ts">
	import LyricsLines from './LyricsLines.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { LyricsResult } from '#lib/types/lyrics.ts';

	interface Props {
		result: LyricsResult;
		positionMs: number;
		onseek: (positionMs: number) => void;
	}

	let { result, positionMs, onseek }: Props = $props();
	const locale = getLocale();
</script>

<!-- Synced lyrics follow the song; plain ones are just text; otherwise, why there are none. -->
{#if result.kind === 'synced'}
	<LyricsLines lines={result.lines} {positionMs} {onseek} />
{:else if result.kind === 'plain'}
	<p class="text-xs text-text-muted">{locale.t('web.lyrics.notSynced')}</p>
	<div class="flex flex-col gap-2 text-xl font-bold tracking-tight sm:text-2xl">
		{#each result.lines as line, index (index)}
			<p class={line === '' ? 'h-4' : undefined}>{line}</p>
		{/each}
	</div>
{:else}
	<p class="text-text-muted">
		{result.kind === 'unavailable'
			? locale.t('errors.LYRICS_UNAVAILABLE')
			: locale.t(`web.lyrics.${result.kind}`)}
	</p>
{/if}
{#if result.kind === 'synced' || result.kind === 'plain'}
	<p class="pt-6 text-xs text-text-muted">{locale.t('web.lyrics.source')}</p>
{/if}
