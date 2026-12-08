import { describe, expect, it, vi } from 'vitest';
import type { AudioProvider } from '../player/audio-provider.ts';
import { track } from '../player/test-helpers.ts';
import { RELATED_TTL_MS, RelatedTracks } from './related-tracks.ts';

function setup(found: string[]) {
	const related = vi.fn<AudioProvider['related']>(() =>
		Promise.resolve(found.map((title) => track(title)))
	);
	const clock = { now: 0 };
	return { related, clock, cache: new RelatedTracks({ related }, () => clock.now) };
}

describe('RelatedTracks', () => {
	it('reuses related tracks for every guild for a while, then asks again', async () => {
		const { related, clock, cache } = setup(['x']);
		await cache.get('g', track('a'));
		await cache.get('other', track('a'));
		expect(related).toHaveBeenCalledOnce();
		clock.now = RELATED_TTL_MS;
		await cache.get('g', track('a'));
		expect(related).toHaveBeenCalledTimes(2);
	});

	it('does not keep empty answers', async () => {
		const { related, cache } = setup([]);
		await cache.get('g', track('a'));
		await cache.get('g', track('a'));
		expect(related).toHaveBeenCalledTimes(2);
	});
});
