<script lang="ts">
	import QueueList from './QueueList.svelte';
	import { requesterName } from '#lib/components/player/requester-name.ts';
	import TrackRow from '#lib/components/track/TrackRow.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PlayerAction } from '#lib/types/player-actions.ts';
	import type { QueueEntry } from '#lib/types/player.ts';

	interface Props {
		/** The track playing, or `null` when nothing is. */
		current: QueueEntry | null;
		upcoming: readonly QueueEntry[];
		/** Sends an action and tells whether the server accepted it. */
		onsend: (action: PlayerAction) => Promise<boolean>;
	}

	let { current, upcoming, onsend }: Props = $props();
	const locale = getLocale();
</script>

<!-- The queue page: what is playing, then what comes next, which can be reordered, played or
     removed. -->
<section class="flex flex-col gap-8">
	<h1 class="text-3xl font-bold tracking-tight">{locale.t('web.queue.page')}</h1>
	{#if current === null}
		<p class="text-text-muted">{locale.t('web.queue.idle')}</p>
	{:else}
		<section class="flex flex-col gap-2">
			<h2 class="text-lg font-bold">{locale.t('web.player.nowPlaying')}</h2>
			<TrackRow
				track={current.track}
				detail={locale.t('web.player.requestedBy', {
					name: requesterName(current.requester, locale.t)
				})}
			/>
		</section>
		<QueueList entries={upcoming} {onsend} />
	{/if}
</section>
