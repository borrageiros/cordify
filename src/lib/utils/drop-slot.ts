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

/**
 * Where an item goes while another one is dragged from `from` towards `slot`, to make room for
 * it: -1 one place up, 1 one place down, 0 where it is. The dragged item itself follows the
 * pointer, so it is 0 here.
 */
export function dragShift(index: number, from: number, slot: number): -1 | 0 | 1 {
	const target = moveTarget(from, slot);
	if (target === null || index === from) return 0;
	if (target > from && index > from && index <= target) return -1;
	if (target < from && index >= target && index < from) return 1;
	return 0;
}

/** `items` with the one at `from` moved to `to`, as `move` does on the server. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
	const moved = items.toSpliced(from, 1);
	const item = items[from];
	return item === undefined ? [...items] : moved.toSpliced(to, 0, item);
}
