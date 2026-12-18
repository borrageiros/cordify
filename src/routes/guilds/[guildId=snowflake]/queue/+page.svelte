<script lang="ts">
	import { APP_NAME } from '#lib/brand.ts';
	import { getPlayer } from '#lib/components/player/player-connection.svelte.ts';
	import QueueView from '#lib/components/queue/QueueView.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PlayerAction } from '#lib/types/player-actions.ts';

	const locale = getLocale();
	const player = getPlayer();
</script>

<svelte:head>
	<title>{locale.t('web.queue.page')} · {APP_NAME}</title>
</svelte:head>

<!-- Live from the player's connection, like the player bar: there is nothing to load. -->
<QueueView
	current={player.snapshot?.current ?? null}
	upcoming={player.snapshot?.upcoming ?? []}
	onsend={(action: PlayerAction) => player.send(action)}
/>
