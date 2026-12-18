<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import type { Snippet } from 'svelte';
	import TrackOptions from './TrackOptions.svelte';
	import TrackRow from './TrackRow.svelte';
	import { getPlayer } from '#lib/components/player/player-connection.svelte.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import IconLink from '#lib/components/ui/IconLink.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { CatalogTrack } from '#lib/types/catalog.ts';
	import type { QueuePosition } from '#lib/types/player.ts';

	interface Props {
		title: string;
		subtitle?: string | undefined;
		/** An arrow before the title that leads back to this page, and its accessible name. */
		back?: { href: ResolvedPathname; label: string };
		tracks: readonly CatalogTrack[];
		onplay: (trackIds: string[], position: QueuePosition) => void;
		/** Shows "play all" and "add all"; for collections such as playlists, not search results. */
		playable?: boolean;
		/** Shown when there are no tracks. */
		empty?: string;
		/** Extra buttons next to the title, such as rename or delete. */
		headerActions?: Snippet;
		/** Extra items in each track's options, such as "remove from this playlist". */
		rowOptions?: Snippet<[CatalogTrack, () => void]>;
	}

	let {
		title,
		subtitle,
		back,
		tracks,
		onplay,
		playable = false,
		empty,
		headerActions,
		rowOptions
	}: Props = $props();
	const locale = getLocale();
	const player = getPlayer();
	const allIds = $derived(tracks.map((item) => item.id));
</script>

<!-- A titled list of tracks: search results, favorites, playlists. A click on a track queues it,
     which plays it when nothing is playing; its other actions are in its options menu. -->
<section class="flex flex-col gap-4">
	<div class="flex flex-wrap items-end justify-between gap-4">
		<div class="flex min-w-0 items-center gap-2">
			{#if back !== undefined}
				<IconLink href={back.href} icon="back" label={back.label} />
			{/if}
			<div class="min-w-0">
				<h1 class="truncate text-3xl font-bold tracking-tight">{title}</h1>
				{#if subtitle !== undefined}
					<p class="text-sm text-text-muted">{subtitle}</p>
				{/if}
			</div>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			{#if playable && tracks.length > 0}
				<Button
					onclick={() => {
						onplay(allIds, 'now');
					}}
				>
					{locale.t('web.track.playAll')}
				</Button>
				<Button
					variant="ghost"
					onclick={() => {
						onplay(allIds, 'last');
					}}
				>
					{locale.t('web.track.addAll')}
				</Button>
			{/if}
			{@render headerActions?.()}
		</div>
	</div>

	{#if tracks.length === 0 && empty !== undefined}
		<p class="text-text-muted">{empty}</p>
	{:else}
		<ol class="flex flex-col">
			{#each tracks as item, index (item.id)}
				<li>
					{#snippet itemOptions(close: () => void)}
						{@render rowOptions?.(item, close)}
					{/snippet}
					<TrackRow
						track={item.track}
						number={index + 1}
						onselect={() => {
							onplay([item.id], 'last');
						}}
						selectLabel={locale.t(
							player.hasCurrent ? 'web.track.addToQueue' : 'web.track.playNow',
							{
								title: item.track.title
							}
						)}
					>
						{#snippet actions()}
							<TrackOptions
								track={item.track}
								trackRef={{ catalogId: item.id }}
								onplay={(position: QueuePosition) => {
									onplay([item.id], position);
								}}
								extra={rowOptions === undefined ? undefined : itemOptions}
							/>
						{/snippet}
					</TrackRow>
				</li>
			{/each}
		</ol>
	{/if}
</section>
