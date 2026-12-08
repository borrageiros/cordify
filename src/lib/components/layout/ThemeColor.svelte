<script lang="ts">
	import { getTheme } from '#lib/theme/theme-state.svelte.ts';

	/** The CSS variable the browser's bars match: the sidebar, the darkest edge of the app. */
	const SIDEBAR_VARIABLE = '--theme-sidebar';
	/** The default theme's sidebar, until the page has read the real one. */
	const FALLBACK_COLOR = '#050505';

	const theme = getTheme();
	let meta: HTMLMetaElement | undefined = $state();

	// The colors live in CSS only, so they are read from the page after each theme change.
	$effect(() => {
		// Reading the theme makes this run again on every change; the page has it applied by then.
		if (meta === undefined || document.documentElement.dataset.theme !== theme.current) return;
		const color = getComputedStyle(document.documentElement).getPropertyValue(SIDEBAR_VARIABLE);
		if (color.trim() !== '') meta.content = color.trim();
	});
</script>

<!-- Colors the browser's toolbar and the installed app's title bar like the current theme. -->
<svelte:head>
	<meta bind:this={meta} name="theme-color" content={FALLBACK_COLOR} />
</svelte:head>
