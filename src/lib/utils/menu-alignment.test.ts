import { describe, expect, it } from 'vitest';
import { intersectSpans, menuAlignment } from './menu-alignment.ts';

const bounds = { left: 0, right: 1000 };

describe('menuAlignment', () => {
	it('opens leftwards, from the button’s right edge, when there is room', () => {
		expect(menuAlignment({ left: 400, right: 440 }, 300, bounds)).toBe('end');
	});

	it('opens rightwards near the left edge', () => {
		expect(menuAlignment({ left: 160, right: 200 }, 300, bounds)).toBe('start');
	});

	it('takes the side with more room when neither fits', () => {
		const narrow = { left: 0, right: 320 };
		expect(menuAlignment({ left: 100, right: 140 }, 300, narrow)).toBe('start');
		expect(menuAlignment({ left: 200, right: 240 }, 300, narrow)).toBe('end');
	});
});

describe('intersectSpans', () => {
	it('keeps the overlap', () => {
		expect(intersectSpans({ left: -10, right: 500 }, bounds)).toEqual({ left: 0, right: 500 });
	});
});
