<script lang="ts">
	import { resolve } from '$app/paths';
	import LanguageOptions from '#lib/components/layout/LanguageOptions.svelte';
	import ThemeOptions from '#lib/components/layout/ThemeOptions.svelte';
	import { getActivity } from '#lib/activity/activity-state.svelte.ts';
	import { getHelp } from '#lib/components/help/help-state.svelte.ts';
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { SessionUser } from '#lib/types/user.ts';

	interface Props {
		user: SessionUser;
		/** Adds the entry that opens the admin panel. */
		isAdmin?: boolean;
		/** Which way the menu opens: `up` at the bottom of the sidebar. */
		placement?: 'up' | 'down';
	}

	let { user, isAdmin = false, placement = 'down' }: Props = $props();
	const locale = getLocale();
	const help = getHelp();
	const activity = getActivity();
</script>

<!-- The profile opens a menu with the language, the theme, the app's version, the Discord
     commands, the person's own stats and signing out. -->
<Dropdown label={locale.t('web.accountMenu')} {placement}>
	{#snippet trigger()}
		<span class="flex min-w-0 items-center gap-3">
			<Avatar
				src={user.avatarUrl}
				alt={locale.t('web.avatar', { name: user.displayName })}
				fallback={user.displayName.charAt(0)}
			/>
			<span class="hidden truncate font-medium sm:inline">{user.displayName}</span>
		</span>
		<!-- Hints that the profile opens the settings: language and theme. -->
		<span class="shrink-0 text-text-muted"><Icon name="settings" size="sm" /></span>
	{/snippet}

	{#snippet children(close: () => void)}
		<LanguageOptions onpick={close} />
		<hr class="my-1 border-border" />
		<ThemeOptions />
		<hr class="my-1 border-border" />
		<p class="px-3 py-2 text-xs text-text-muted">
			{locale.t('web.version', { version: __APP_VERSION__ })}
		</p>
		<Button
			variant="row"
			onclick={() => {
				close();
				help.open();
			}}
		>
			<span class="flex items-center gap-3">
				<Icon name="help" size="sm" />
				{locale.t('web.help.title')}
			</span>
		</Button>
		<Button variant="row" href={resolve('/stats')} onclick={close}>
			<span class="flex items-center gap-3">
				<Icon name="stats" size="sm" />
				{locale.t('web.stats.mine.title')}
			</span>
		</Button>
		{#if isAdmin}
			<Button variant="row" href={resolve('/admin')} onclick={close}>
				<span class="flex items-center gap-3">
					<Icon name="shield" size="sm" />
					{locale.t('web.admin.title')}
				</span>
			</Button>
		{/if}
		<!-- Inside Discord the session comes from Discord itself: there is nothing to sign out of. -->
		{#if !activity.isEmbedded}
			<form method="POST" action={resolve('/auth/logout')}>
				<Button type="submit" variant="row" danger>
					<span class="flex items-center gap-3">
						<Icon name="logout" size="sm" />
						{locale.t('web.logout')}
					</span>
				</Button>
			</form>
		{/if}
	{/snippet}
</Dropdown>
