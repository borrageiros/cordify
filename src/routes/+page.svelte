<script lang="ts">
	import LoginCard from '#lib/components/auth/LoginCard.svelte';
	import GuildList from '#lib/components/guild/GuildList.svelte';
	import HomeHero from '#lib/components/home/HomeHero.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const locale = getLocale();
</script>

{#if data.errorCode !== null}
	<Alert message={locale.t(`errors.${data.errorCode}`)} />
{/if}

{#if data.servers === null || data.user === null}
	<LoginCard />
{:else}
	<div class="flex flex-col">
		<HomeHero userName={data.user.displayName} presence={data.voicePresence} />
		<GuildList guilds={data.servers} />
	</div>
{/if}
