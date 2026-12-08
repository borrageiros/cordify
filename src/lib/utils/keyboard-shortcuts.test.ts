import { describe, expect, it } from 'vitest';
import { shortcutOf, type ShortcutKey } from './keyboard-shortcuts.ts';

function press(key: string, modifiers: Partial<ShortcutKey> = {}): ShortcutKey {
	return { key, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...modifiers };
}

describe('shortcutOf', () => {
	it('toggles playback with Space', () => {
		expect(shortcutOf(press(' '), false)).toBe('togglePlayback');
	});

	it('focuses the search with a slash', () => {
		expect(shortcutOf(press('/'), false)).toBe('focusSearch');
	});

	it('focuses the search with Ctrl+F or Cmd+F, even while typing', () => {
		expect(shortcutOf(press('f', { ctrlKey: true }), true)).toBe('focusSearch');
		expect(shortcutOf(press('F', { metaKey: true }), false)).toBe('focusSearch');
	});

	it('leaves plain keys to a focused field, button or slider', () => {
		expect(shortcutOf(press(' '), true)).toBeNull();
		expect(shortcutOf(press('/'), true)).toBeNull();
	});

	it('ignores other keys and combinations', () => {
		expect(shortcutOf(press('k'), false)).toBeNull();
		expect(shortcutOf(press(' ', { ctrlKey: true }), false)).toBeNull();
		expect(shortcutOf(press(' ', { shiftKey: true }), false)).toBeNull();
		expect(shortcutOf(press('f', { ctrlKey: true, shiftKey: true }), false)).toBeNull();
		expect(shortcutOf(press('f', { ctrlKey: true, altKey: true }), false)).toBeNull();
	});
});
