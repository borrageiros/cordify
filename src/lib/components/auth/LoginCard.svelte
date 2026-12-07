<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import Equalizer from './Equalizer.svelte';
	import { APP_NAME } from '#lib/brand.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';

	const locale = getLocale();
</script>

<!-- An equalizer above, its reflection below, and the brand and sign-in between them. -->
<section class="flex flex-1 flex-col items-center justify-center gap-8 py-16 text-center">
	<Equalizer />
	<div class="flex flex-col items-center gap-4">
		<!-- Decorative: the name below says what it is. -->
		<!-- The animated logo, or the still one when the system asks for reduced motion. -->
		<picture>
			<source srcset={asset('logo.svg')} media="(prefers-reduced-motion: reduce)" />
			<img src={asset('logo-animation.svg')} alt="" class="h-28 w-auto" />
		</picture>
		<h1 class="text-5xl font-bold tracking-tight">{APP_NAME}</h1>
	</div>
	<Button href={resolve('/auth/login')}>{locale.t('web.login.button')}</Button>
	<Equalizer mirrored />
</section>
