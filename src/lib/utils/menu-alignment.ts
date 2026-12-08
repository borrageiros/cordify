/**
 * Which side a dropdown panel lines up with its button, so it is not cut off by the edge of
 * the screen or of the scrolling column it is in.
 */

/** A horizontal stretch of the screen, in pixels. */
export interface Span {
	readonly left: number;
	readonly right: number;
}

/** `end`: the panel's right edge on the button's, opening leftwards. `start`: the reverse. */
export type MenuAlignment = 'start' | 'end';

/**
 * `end` when the panel fits that way, as menus usually open; otherwise `start` if that fits;
 * when neither does, the side with more room.
 */
export function menuAlignment(trigger: Span, panelWidth: number, bounds: Span): MenuAlignment {
	if (trigger.right - panelWidth >= bounds.left) return 'end';
	if (trigger.left + panelWidth <= bounds.right) return 'start';
	return trigger.right - bounds.left >= bounds.right - trigger.left ? 'end' : 'start';
}

/** The part of `a` that is also in `b`. */
export function intersectSpans(a: Span, b: Span): Span {
	return { left: Math.max(a.left, b.left), right: Math.min(a.right, b.right) };
}
