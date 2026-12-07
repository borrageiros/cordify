<script lang="ts">
	import { asset } from '$app/paths';
	import type { Locale } from '#lib/i18n/locales.ts';

	interface Props {
		locale: Locale;
	}

	let { locale }: Props = $props();

	// SVG files rather than emoji: Windows shows emoji flags as two letters.
	const FLAGS: Readonly<Record<Locale, string>> = {
		en: asset('flags/en.svg'),
		es: asset('flags/es.svg')
	};
</script>

<!-- Decorative: the language name is always next to it. -->
<img src={FLAGS[locale]} alt="" class="h-3.5 w-5 shrink-0 rounded-xs object-cover" />
