<script lang="ts">
	import { resolve } from '$app/paths';
	import LanguageOptions from '#lib/components/layout/LanguageOptions.svelte';
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { SessionUser } from '#lib/types/user.ts';

	interface Props {
		user: SessionUser;
		/** Which way the menu opens: `up` at the bottom of the sidebar. */
		placement?: 'up' | 'down';
	}

	let { user, placement = 'down' }: Props = $props();
	const locale = getLocale();
</script>

<!-- The profile opens a menu with the language and signing out. -->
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
	{/snippet}

	{#snippet children(close: () => void)}
		<LanguageOptions onpick={close} />
		<hr class="my-1 border-border" />
		<form method="POST" action={resolve('/auth/logout')}>
			<Button type="submit" variant="row" danger>
				<span class="flex items-center gap-3">
					<Icon name="logout" size="sm" />
					{locale.t('web.logout')}
				</span>
			</Button>
		</form>
	{/snippet}
</Dropdown>
