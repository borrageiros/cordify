<script lang="ts">
	import type { Snippet } from 'svelte';
	import { invalidate } from '$app/navigation';
	import { PlayerConnection, setPlayer } from './player-connection.svelte.ts';
	import { GUILD_HISTORY_DEPENDENCY } from '#lib/types/realtime.ts';

	interface Props {
		/** Fixed for the life of the component: re-create it (`{#key}`) to switch guilds. */
		guildId: string;
		children: Snippet;
	}

	let { guildId, children }: Props = $props();

	// svelte-ignore state_referenced_locally
	const connection = setPlayer(new PlayerConnection(guildId));

	$effect(() => connection.connect());

	// A new track means a new history entry: reload what the pages show from history.
	let lastEntryId: string | null | undefined;
	$effect(() => {
		const entryId = connection.snapshot?.current?.entryId ?? null;
		const isFirstState = lastEntryId === undefined;
		const changed = entryId !== null && entryId !== lastEntryId;
		lastEntryId = entryId;
		if (!isFirstState && changed) void invalidate(GUILD_HISTORY_DEPENDENCY);
	});
</script>

<!-- Shares one live connection to a guild's player with every component below it. -->
{@render children()}
