import { describe, expect, it } from 'vitest';
import { AppError } from '../errors.ts';
import {
	advance,
	clearUpcoming,
	EMPTY_QUEUE,
	enqueue,
	MAX_HISTORY_SIZE,
	move,
	remove,
	resetQueue,
	rewind,
	shuffle,
	type QueueState
} from './queue.ts';
import { entry } from './test-helpers.ts';
import { MAX_QUEUE_SIZE } from '#lib/types/player.ts';

const titles = (entries: QueueState['upcoming']): string[] => entries.map((e) => e.track.title);

function queueOf(current: string | null, upcoming: string[], history: string[] = []): QueueState {
	return {
		...EMPTY_QUEUE,
		current: current === null ? null : entry(current),
		upcoming: upcoming.map((title) => entry(title)),
		history: history.map((title) => entry(title))
	};
}

function expectCode(fn: () => unknown, code: string): void {
	try {
		fn();
	} catch (error) {
		expect(error).toBeInstanceOf(AppError);
		expect(error).toHaveProperty('code', code);
		return;
	}
	expect.fail(`expected ${code}`);
}

describe('enqueue', () => {
	it('adds entries at the end', () => {
		const state = enqueue(queueOf('a', ['b']), [entry('c')]);
		expect(titles(state.upcoming)).toEqual(['b', 'c']);
	});

	it('adds entries right after the current one with next', () => {
		const state = enqueue(queueOf('a', ['b']), [entry('c')], { next: true });
		expect(titles(state.upcoming)).toEqual(['c', 'b']);
	});

	it('refuses to grow past the maximum size', () => {
		const full = {
			...EMPTY_QUEUE,
			upcoming: Array.from({ length: MAX_QUEUE_SIZE }, (_, i) => entry(String(i)))
		};
		expectCode(() => enqueue(full, [entry('extra')]), 'QUEUE_FULL');
	});
});

describe('advance', () => {
	it('moves the current entry to history and starts the next one', () => {
		const state = advance(queueOf('a', ['b', 'c']), 'finished');
		expect(state.current?.track.title).toBe('b');
		expect(titles(state.upcoming)).toEqual(['c']);
		expect(titles(state.history)).toEqual(['a']);
	});

	it('starts the first upcoming entry when nothing is current', () => {
		expect(advance(queueOf(null, ['a']), 'skipped').current?.track.title).toBe('a');
	});

	it('ends with no current entry when the queue runs out', () => {
		expect(advance(queueOf('a', []), 'finished').current).toBeNull();
	});

	it('repeats the current entry with track loop when it finishes', () => {
		const state = { ...queueOf('a', ['b']), loop: 'track' as const };
		expect(advance(state, 'finished')).toBe(state);
	});

	it('ignores track loop when skipping', () => {
		const state = { ...queueOf('a', ['b']), loop: 'track' as const };
		expect(advance(state, 'skipped').current?.track.title).toBe('b');
	});

	it('sends the current entry to the end with queue loop', () => {
		const state = advance({ ...queueOf('a', ['b']), loop: 'queue' }, 'finished');
		expect(state.current?.track.title).toBe('b');
		expect(titles(state.upcoming)).toEqual(['a']);
	});

	it('keeps at most MAX_HISTORY_SIZE entries in history', () => {
		const history = Array.from({ length: MAX_HISTORY_SIZE }, (_, i) => String(i));
		const state = advance(queueOf('last', [], history), 'finished');
		expect(state.history).toHaveLength(MAX_HISTORY_SIZE);
		expect(state.history.at(-1)?.track.title).toBe('last');
	});
});

describe('rewind', () => {
	it('plays the last history entry and puts the current one next', () => {
		const state = rewind(queueOf('b', ['c'], ['a']));
		expect(state.current?.track.title).toBe('a');
		expect(titles(state.upcoming)).toEqual(['b', 'c']);
		expect(state.history).toHaveLength(0);
	});

	it('fails when there is no history', () => {
		expectCode(() => rewind(queueOf('a', [])), 'NO_PREVIOUS_TRACK');
	});
});

describe('remove and move', () => {
	it('removes an upcoming entry by id', () => {
		expect(titles(remove(queueOf('a', ['b', 'c']), 'id-b').upcoming)).toEqual(['c']);
	});

	it('moves an upcoming entry to a new index', () => {
		expect(titles(move(queueOf(null, ['a', 'b', 'c']), 'id-c', 0).upcoming)).toEqual([
			'c',
			'a',
			'b'
		]);
		expect(titles(move(queueOf(null, ['a', 'b', 'c']), 'id-a', 2).upcoming)).toEqual([
			'b',
			'c',
			'a'
		]);
	});

	it('clamps the target index to the queue bounds', () => {
		expect(titles(move(queueOf(null, ['a', 'b']), 'id-a', 99).upcoming)).toEqual(['b', 'a']);
		expect(titles(move(queueOf(null, ['a', 'b']), 'id-b', -5).upcoming)).toEqual(['b', 'a']);
	});

	it('fails for an entry that is not upcoming', () => {
		expectCode(() => remove(queueOf('a', ['b']), 'id-a'), 'QUEUE_ENTRY_NOT_FOUND');
		expectCode(() => move(queueOf('a', ['b']), 'missing', 0), 'QUEUE_ENTRY_NOT_FOUND');
	});
});

describe('shuffle', () => {
	it('reorders only the upcoming entries, keeping all of them', () => {
		const state = shuffle(queueOf('a', ['b', 'c', 'd', 'e']), () => 0);
		expect(state.current?.track.title).toBe('a');
		expect(titles(state.upcoming).sort()).toEqual(['b', 'c', 'd', 'e']);
		expect(titles(state.upcoming)).not.toEqual(['b', 'c', 'd', 'e']);
	});
});

describe('clearUpcoming and resetQueue', () => {
	it('clearUpcoming keeps the current entry', () => {
		const state = clearUpcoming(queueOf('a', ['b']));
		expect(state.current?.track.title).toBe('a');
		expect(state.upcoming).toHaveLength(0);
	});

	it('resetQueue empties everything but keeps the loop mode', () => {
		const state = resetQueue({ ...queueOf('a', ['b'], ['z']), loop: 'queue' });
		expect(state).toEqual({ ...EMPTY_QUEUE, loop: 'queue' });
	});
});
