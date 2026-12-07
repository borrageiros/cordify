import { describe, expect, it } from 'vitest';
import { track } from '../player/test-helpers.ts';
import { CATALOG_MAX_SIZE, CATALOG_TTL_MS, TrackCatalog } from './track-catalog.ts';

function setup() {
	const clock = { now: 0 };
	let next = 0;
	const catalog = new TrackCatalog(
		() => clock.now,
		() => `id-${String(++next)}`
	);
	return { catalog, clock };
}

describe('TrackCatalog', () => {
	it('resolves issued ids to their tracks, in order', () => {
		const { catalog } = setup();
		const a = catalog.issue(track('a'));
		const b = catalog.issue(track('b'));

		expect(catalog.resolve([b.id, a.id]).map((t) => t.title)).toEqual(['b', 'a']);
	});

	it('gives the same track the same id', () => {
		const { catalog } = setup();

		expect(catalog.issue(track('a')).id).toBe(catalog.issue(track('a')).id);
	});

	it('rejects unknown ids', () => {
		const { catalog } = setup();

		expect(() => catalog.resolve(['made-up'])).toThrow(
			expect.objectContaining({ code: 'TRACK_EXPIRED' })
		);
	});

	it('expires ids that were not used for a while, and keeps used ones alive', () => {
		const { catalog, clock } = setup();
		const used = catalog.issue(track('used'));
		const idle = catalog.issue(track('idle'));

		clock.now = CATALOG_TTL_MS - 1;
		catalog.resolve([used.id]);
		clock.now = CATALOG_TTL_MS;

		expect(catalog.resolve([used.id])).toHaveLength(1);
		expect(() => catalog.resolve([idle.id])).toThrow();
	});

	it('forgets the least recently used tracks past its size limit', () => {
		const { catalog } = setup();
		const first = catalog.issue(track('first'));
		const second = catalog.issue(track('second'));
		catalog.resolve([first.id]);

		for (let i = 0; i < CATALOG_MAX_SIZE - 1; i++) catalog.issue(track(`t${String(i)}`));

		expect(catalog.resolve([first.id])).toHaveLength(1);
		expect(() => catalog.resolve([second.id])).toThrow();
	});
});
