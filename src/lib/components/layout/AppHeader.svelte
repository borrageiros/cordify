<script lang="ts">
	import Brand from './Brand.svelte';
	import LanguageSelect from './LanguageSelect.svelte';
	import UserMenu from '#lib/components/auth/UserMenu.svelte';
	import type { SessionUser } from '#lib/types/user.ts';

	interface Props {
		user: SessionUser | null;
		/** Hides the header on large screens, where the sidebar shows the brand, language and account. */
		hasSidebar: boolean;
	}

	let { user, hasSidebar }: Props = $props();
</script>

<header class={['flex items-center justify-between gap-4 py-4', hasSidebar && 'lg:hidden']}>
	<Brand />
	<div class="flex items-center gap-2">
		<!-- Signed in, the language is in the account menu. -->
		{#if user === null}
			<LanguageSelect />
		{:else}
			<UserMenu {user} />
		{/if}
	</div>
</header>
