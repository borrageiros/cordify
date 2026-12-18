<script lang="ts">
	import NowPlaying from './NowPlaying.svelte';
	import QueueList from '#lib/components/queue/QueueList.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PlayerAction } from '#lib/types/player-actions.ts';
	import type { PlayerSnapshot, QueueEntry } from '#lib/types/player.ts';

	interface Props {
		snapshot: PlayerSnapshot;
		/** The loaded track: the panel is only shown while there is one. */
		current: QueueEntry;
		/** Sends an action and tells whether the server accepted it. */
		onsend: (action: PlayerAction) => Promise<boolean>;
	}

	let { snapshot, current, onsend }: Props = $props();
	const locale = getLocale();
</script>

<!-- The right-hand panel: what is playing and what comes next. -->
<div class="flex flex-col gap-8">
	<p class="text-sm font-bold">{locale.t('web.player.nowPlaying')}</p>
	<NowPlaying entry={current} />
	<QueueList entries={snapshot.upcoming} {onsend} />
</div>
