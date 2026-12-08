<script lang="ts">
	import LocaleFlag from './LocaleFlag.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import MenuHeading from '#lib/components/ui/MenuHeading.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { LOCALE_NAMES, LOCALES, type Locale } from '#lib/i18n/locales.ts';

	interface Props {
		/** Called after a language is picked, to close the menu it is in. */
		onpick?: (locale: Locale) => void;
	}

	let { onpick }: Props = $props();
	const locale = getLocale();
</script>

<!-- One row per language, with its flag; the current one is checked. -->
<MenuHeading>{locale.t('web.language')}</MenuHeading>
{#each LOCALES as code (code)}
	<Button
		variant="row"
		current={code === locale.current}
		onclick={() => {
			locale.set(code);
			onpick?.(code);
		}}
	>
		<span class="flex items-center gap-3" lang={code}>
			<LocaleFlag locale={code} />
			{LOCALE_NAMES[code]}
		</span>
		{#if code === locale.current}
			<span class="text-accent"><Icon name="check" size="sm" /></span>
		{/if}
	</Button>
{/each}
