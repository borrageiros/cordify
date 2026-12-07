import { describe, expect, it } from 'vitest';
import { moveTarget, slotAt } from './drop-slot.ts';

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
