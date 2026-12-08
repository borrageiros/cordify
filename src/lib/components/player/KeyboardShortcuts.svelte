<script lang="ts">
	import { SEARCH_INPUT_ID } from './search-input.ts';
	import type { PlayerAction } from '#lib/types/player-actions.ts';
	import type { PlayerSnapshot } from '#lib/types/player.ts';
	import { shortcutOf } from '#lib/utils/keyboard-shortcuts.ts';

	interface Props {
		/** `null` while the bot is not in a channel: Space then does nothing. */
		snapshot: PlayerSnapshot | null;
		onaction: (action: PlayerAction) => void;
	}

	let { snapshot, onaction }: Props = $props();

	/** Elements that type plain keys, or act on Space themselves. */
	const USES_KEYS = [
		'input',
		'textarea',
		'select',
		'button',
		'summary',
		'a[href]',
		'[contenteditable=""]',
		'[contenteditable="true"]',
		'[role="button"]',
		'[role="slider"]',
		'[role="checkbox"]',
		'[role="switch"]',
		'[role="menuitem"]',
		'[role="option"]',
		'[role="tab"]'
	].join(',');

	const usesKeys = (target: EventTarget | null): boolean =>
		target instanceof Element && target.closest(USES_KEYS) !== null;

	function togglePlayback(): boolean {
		if (snapshot?.current === undefined || snapshot.current === null) return false;
		onaction({ type: snapshot.status === 'playing' ? 'pause' : 'resume' });
		return true;
	}

	function focusSearch(): boolean {
		const input = document.getElementById(SEARCH_INPUT_ID);
		if (!(input instanceof HTMLInputElement)) return false;
		input.focus();
		input.select();
		return true;
	}

	function onkeydown(event: KeyboardEvent): void {
		if (event.defaultPrevented || event.repeat || event.isComposing) return;
		const shortcut = shortcutOf(event, usesKeys(event.target));
		if (shortcut === null) return;
		const handled = shortcut === 'togglePlayback' ? togglePlayback() : focusSearch();
		// Only then: otherwise Space keeps scrolling the page and Ctrl+F keeps opening find.
		if (handled) event.preventDefault();
	}
</script>

<!-- Space plays or pauses; `/`, Ctrl+F or Cmd+F jump to the search. Renders nothing. -->
<svelte:window {onkeydown} />
