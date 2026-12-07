<script lang="ts">
	import LanguageOptions from './LanguageOptions.svelte';
	import LocaleFlag from './LocaleFlag.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { LOCALE_NAMES } from '#lib/i18n/locales.ts';

	const locale = getLocale();
</script>

<!-- The language picker on its own, for when there is no profile menu to hold it. -->
<Dropdown label={locale.t('web.language')}>
	{#snippet trigger()}
		<span class="flex items-center gap-2">
			<LocaleFlag locale={locale.current} />
			{LOCALE_NAMES[locale.current]}
		</span>
	{/snippet}
	{#snippet children(close: () => void)}
		<LanguageOptions onpick={close} />
	{/snippet}
</Dropdown>
