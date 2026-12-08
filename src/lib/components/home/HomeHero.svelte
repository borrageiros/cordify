<script lang="ts">
	import HomeGreeting from './HomeGreeting.svelte';
	import VoicePresenceCard from '#lib/components/guild/VoicePresenceCard.svelte';
	import type { HomeGuild } from '#lib/types/home.ts';
	import type { VoicePresence } from '#lib/types/user.ts';

	interface Props {
		userName: string;
		presence: VoicePresence<HomeGuild> | null;
	}

	let { userName, presence }: Props = $props();
</script>

<!-- Top of the home page: a wash of the theme's accent behind the greeting and, when the user is
     in a voice channel, the shortcut to it. -->
<header
	class="mt-6 flex flex-col gap-6 rounded-card bg-linear-to-b from-accent/20 to-transparent p-6 sm:p-8"
>
	<HomeGreeting name={userName} />
	{#if presence !== null}
		<VoicePresenceCard {presence} />
	{/if}
</header>
