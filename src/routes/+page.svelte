<script lang="ts">
	import LoginCard from '#lib/components/auth/LoginCard.svelte';
	import GuildList from '#lib/components/guild/GuildList.svelte';
	import VoicePresenceCard from '#lib/components/guild/VoicePresenceCard.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const locale = getLocale();
</script>

{#if data.errorCode !== null}
	<Alert message={locale.t(`errors.${data.errorCode}`)} />
{/if}

{#if data.guilds === null}
	<LoginCard />
{:else}
	<div class="flex flex-col">
		{#if data.voicePresence !== null}
			<VoicePresenceCard presence={data.voicePresence} />
		{/if}
		<GuildList guilds={data.guilds} />
	</div>
{/if}
