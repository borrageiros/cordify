<script lang="ts">
	import MenuHeading from '#lib/components/ui/MenuHeading.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { getTheme } from '#lib/theme/theme-state.svelte.ts';
	import { THEMES } from '#lib/theme/themes.ts';

	const locale = getLocale();
	const theme = getTheme();
</script>

<!-- One swatch per theme. Each swatch carries its own `data-theme`, so it is painted with that
     theme's colors: its background and its accent. The menu stays open to compare them. -->
<MenuHeading>{locale.t('web.theme')}</MenuHeading>
<div class="flex flex-wrap gap-2 px-3 py-1">
	{#each THEMES as code (code)}
		{@const name = locale.t(`web.themes.${code}`)}
		<button
			type="button"
			aria-label={name}
			title={name}
			aria-pressed={code === theme.current}
			onclick={() => {
				theme.set(code);
			}}
			class={[
				'cursor-pointer rounded-pill p-0.5 ring-2 transition-colors',
				'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
				code === theme.current ? 'ring-accent' : 'ring-transparent hover:ring-text-muted'
			]}
		>
			<span
				data-theme={code}
				class="block size-7 rounded-pill border border-border bg-linear-135 from-bg from-50% to-accent to-50%"
			></span>
		</button>
	{/each}
</div>
