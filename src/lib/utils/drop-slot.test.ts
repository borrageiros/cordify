import { describe, expect, it } from 'vitest';
import { dragShift, moveItem, moveTarget, slotAt } from './drop-slot.ts';

describe('slotAt', () => {
	const middles = [10, 30, 50];

	it('counts the items above the pointer', () => {
		expect(slotAt(middles, 0)).toBe(0);
		expect(slotAt(middles, 20)).toBe(1);
		expect(slotAt(middles, 45)).toBe(2);
		expect(slotAt(middles, 99)).toBe(3);
	});

	it('works with an empty list', () => {
		expect(slotAt([], 10)).toBe(0);
	});
});

describe('moveTarget', () => {
	it('ignores the slots around the item itself', () => {
		expect(moveTarget(2, 2)).toBeNull();
		expect(moveTarget(2, 3)).toBeNull();
	});

	it('moves up to the slot', () => {
		expect(moveTarget(2, 0)).toBe(0);
		expect(moveTarget(3, 1)).toBe(1);
	});

	it('moves down to the slot, counting without the item', () => {
		expect(moveTarget(0, 2)).toBe(1);
		expect(moveTarget(0, 4)).toBe(3);
	});
});

describe('dragShift', () => {
	it('moves the items between down a place up when dragging down', () => {
		// Item 1 dragged to the slot after item 3: items 2 and 3 move up.
		expect([0, 1, 2, 3, 4].map((index) => dragShift(index, 1, 4))).toEqual([0, 0, -1, -1, 0]);
	});

	it('moves the items between up a place down when dragging up', () => {
		// Item 3 dragged to the slot before item 1: items 1 and 2 move down.
		expect([0, 1, 2, 3, 4].map((index) => dragShift(index, 3, 1))).toEqual([0, 1, 1, 0, 0]);
	});

	it('moves nothing while the item is over its own place', () => {
		expect([0, 1, 2].map((index) => dragShift(index, 1, 1))).toEqual([0, 0, 0]);
		expect([0, 1, 2].map((index) => dragShift(index, 1, 2))).toEqual([0, 0, 0]);
	});
});

describe('moveItem', () => {
	it('moves an item down', () => {
		expect(moveItem(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
	});

	it('moves an item up', () => {
		expect(moveItem(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c']);
	});

	it('leaves the list as it is for an index out of range', () => {
		expect(moveItem(['a', 'b'], 5, 0)).toEqual(['a', 'b']);
	});
});
