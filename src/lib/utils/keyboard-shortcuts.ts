/**
 * The web's keyboard shortcuts: Space plays or pauses; `/`, Ctrl+F or Cmd+F focus the search.
 * Pure, so the rules can be tested without a DOM; the component passes in what it knows about
 * the focused element.
 */

/** What a key press asks for. */
export type Shortcut = 'togglePlayback' | 'focusSearch';

/** The parts of a `KeyboardEvent` the shortcuts look at. */
export type ShortcutKey = Pick<
	KeyboardEvent,
	'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'
>;

const SPACE = ' ';
const SLASH = '/';
const FIND = 'f';

/**
 * The shortcut a key press triggers, or `null` when the page should handle it as usual.
 * @param focusUsesKey whether the focused element already does something with plain keys:
 *   a field types them, a button or a slider acts on Space. Those keep them.
 */
export function shortcutOf(key: ShortcutKey, focusUsesKey: boolean): Shortcut | null {
	if (key.altKey || key.shiftKey) return null;
	const command = key.ctrlKey || key.metaKey;
	// Replaces the browser's find on purpose: on this app, finding means searching for music.
	if (command) return key.key.toLowerCase() === FIND ? 'focusSearch' : null;
	if (focusUsesKey) return null;
	if (key.key === SPACE) return 'togglePlayback';
	if (key.key === SLASH) return 'focusSearch';
	return null;
}
