<script lang="ts">
	import { getPlayer, type TracksAddedNotice } from './player-connection.svelte.ts';
	import ToastStack from '#lib/components/ui/ToastStack.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';

	interface Props {
		/** The signed-in user: their own additions are told in their own words. */
		selfId: string | null;
	}

	let { selfId }: Props = $props();
	const player = getPlayer();
	const locale = getLocale();

	/** How long each notice stays. */
	const NOTICE_MS = 5_000;
	/** Notices shown at once; a new one pushes the oldest out. */
	const MAX_NOTICES = 3;

	let toasts: { id: number; text: string }[] = $state([]);
	let nextId = 0;

	function textOf(notice: TracksAddedNotice): string {
		const params = { name: notice.requester.displayName, title: notice.title, count: notice.count };
		// Confirms the user's own additions once the server has them, wherever the queue is.
		if (notice.requester.id === selfId) {
			if (notice.count > 1) return locale.t('web.notices.selfAddedMany', params);
			return locale.t(`web.notices.selfAdded.${notice.position}`, params);
		}
		if (notice.count > 1) return locale.t('web.notices.addedMany', params);
		return locale.t(`web.notices.added.${notice.position}`, params);
	}

	// Subscribes to the connection; the timers go with the component.
	$effect(() => {
		const timers: ReturnType<typeof setTimeout>[] = [];
		const stop = player.onTracksAdded((notice) => {
			const id = nextId++;
			toasts = [...toasts, { id, text: textOf(notice) }].slice(-MAX_NOTICES);
			timers.push(
				setTimeout(() => {
					toasts = toasts.filter((toast) => toast.id !== id);
				}, NOTICE_MS)
			);
		});
		return () => {
			stop();
			for (const timer of timers) clearTimeout(timer);
		};
	});
</script>

<!-- What is added to the queue, from Discord or the web: "Ana added X" for others' additions,
     "Added to the queue: X" for the user's own. -->
<ToastStack {toasts} />
