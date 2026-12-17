<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { getActivity } from '#lib/activity/activity-state.svelte.ts';
	import ActivityLaunch from '#lib/components/activity/ActivityLaunch.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const activity = getActivity();
	let status = $state<'starting' | 'failed'>('starting');

	async function start(): Promise<void> {
		const guildId = await activity.start(data.clientId, data.publicUrl);
		// The layout's data (user, servers) was loaded before signing in: load it again.
		const target =
			guildId === null ? resolve('/') : resolve('/guilds/[guildId=snowflake]', { guildId });
		await goto(target, { replace: true, refreshAll: true });
	}

	onMount(() => {
		start().catch(() => {
			// The user declined, or Discord or the login failed: the page offers to try again.
			status = 'failed';
		});
	});
</script>

<!-- A new SDK connection needs a fresh page: retrying reloads the launch URL. -->
<ActivityLaunch
	{status}
	onretry={() => {
		location.reload();
	}}
/>
