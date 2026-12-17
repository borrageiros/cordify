<script lang="ts">
	import { getActivity } from '#lib/activity/activity-state.svelte.ts';

	const activity = getActivity();

	/** Whether following the link would leave the app: a new tab or another site. */
	function leavesApp(link: HTMLAnchorElement): boolean {
		return link.target === '_blank' || link.origin !== location.origin;
	}

	function onclick(event: MouseEvent): void {
		if (!activity.isEmbedded || !(event.target instanceof Element)) return;
		const link = event.target.closest('a[href]');
		if (!(link instanceof HTMLAnchorElement) || !leavesApp(link)) return;
		event.preventDefault();
		activity.openExternal(link.href);
	}
</script>

<!-- Inside Discord's iframe a link cannot open a tab or leave the app, so links that would are
     opened in the browser through Discord. Renders nothing. -->
<svelte:document onclickcapture={onclick} />
