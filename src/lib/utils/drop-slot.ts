/**
 * Position math for reordering a list by dragging. A "slot" is a gap between items: slot `i` is
 * right before item `i`, and slot `length` is after the last one.
 */

/** The slot under `y`: the number of items whose vertical middle is above it. */
export function slotAt(middles: readonly number[], y: number): number {
	return middles.filter((middle) => middle < y).length;
}

/**
 * The index to move the item at `from` to, so it lands in `slot`, as `move` expects it: counted
 * once the item is taken out. `null` when the slot is right before or after the item itself.
 */
export function moveTarget(from: number, slot: number): number | null {
	if (slot === from || slot === from + 1) return null;
	return slot > from ? slot - 1 : slot;
}
