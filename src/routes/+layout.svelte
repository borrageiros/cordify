<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { APP_NAME } from '#lib/brand.ts';
	import { page } from '$app/state';
	import { ActivityState, setActivity } from '#lib/activity/activity-state.svelte.ts';
	import ActivityLinks from '#lib/components/activity/ActivityLinks.svelte';
	import { HelpState, setHelp } from '#lib/components/help/help-state.svelte.ts';
	import AppShell from '#lib/components/layout/AppShell.svelte';
	import ThemeColor from '#lib/components/layout/ThemeColor.svelte';
	import { LibraryState, setLibrary } from '#lib/components/library/library-state.svelte.ts';
	import { LocaleState, setLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { setTheme, ThemeState } from '#lib/theme/theme-state.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// The initial locale and theme only seed the state; later changes come from the user, not
	// from data.
	// svelte-ignore state_referenced_locally
	const locale = setLocale(new LocaleState(data.serverLocale));
	// svelte-ignore state_referenced_locally
	setTheme(new ThemeState(data.theme));
	setLibrary(new LibraryState());
	setHelp(new HelpState());
	setActivity(new ActivityState());

	onMount(() => {
		locale.detect();
	});
</script>

<svelte:head>
	<link rel="icon" type="image/svg+xml" href={asset('logo.svg')} />
	<link rel="icon" type="image/png" sizes="256x256" href={asset('logo.png')} />
	<link rel="apple-touch-icon" href={asset('logo.png')} />
	<link rel="manifest" href={asset('manifest.webmanifest')} />
	<title>{APP_NAME}</title>
</svelte:head>

<ThemeColor />
<ActivityLinks />

<AppShell
	user={data.user}
	isAdmin={data.isAdmin}
	guilds={data.guilds}
	listsGuilds={data.activityGuildId === null}
	activeGuildId={page.params.guildId}
>
	{@render children()}
</AppShell>
