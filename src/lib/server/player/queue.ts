/**
 * Queue logic as pure functions over an immutable state. The player owns the only state
 * and replaces it with the result of these functions.
 */
import { AppError } from '../errors.ts';
import { MAX_QUEUE_SIZE, type LoopMode, type QueueEntry } from '#lib/types/player.ts';

export const MAX_HISTORY_SIZE = 50;

export interface QueueState {
	readonly current: QueueEntry | null;
	readonly upcoming: readonly QueueEntry[];
	/** Played entries, oldest first. Used by "previous". */
	readonly history: readonly QueueEntry[];
	readonly loop: LoopMode;
}

export const EMPTY_QUEUE: QueueState = { current: null, upcoming: [], history: [], loop: 'off' };

/** Why the queue moves forward. A skip ignores track loop; a finished track honors it. */
export type AdvanceReason = 'finished' | 'skipped';

/**
 * Adds entries at the end of the queue, or right after the current track with `next`.
 * @throws {AppError} `QUEUE_FULL` when the queue would exceed `MAX_QUEUE_SIZE`.
 */
export function enqueue(
	state: QueueState,
	entries: readonly QueueEntry[],
	options: { next?: boolean } = {}
): QueueState {
	if (state.upcoming.length + entries.length > MAX_QUEUE_SIZE) {
		throw new AppError('QUEUE_FULL', 'queue is full', { params: { max: MAX_QUEUE_SIZE } });
	}
	const upcoming =
		options.next === true ? [...entries, ...state.upcoming] : [...state.upcoming, ...entries];
	return { ...state, upcoming };
}

/** Moves to the next entry. With no current entry it starts the first upcoming one. */
export function advance(state: QueueState, reason: AdvanceReason): QueueState {
	const { current } = state;
	if (current !== null && reason === 'finished' && state.loop === 'track') return state;

	const upcoming =
		current !== null && state.loop === 'queue' ? [...state.upcoming, current] : state.upcoming;
	const history =
		current === null ? state.history : [...state.history, current].slice(-MAX_HISTORY_SIZE);
	const [next = null, ...rest] = upcoming;
	return { ...state, current: next, upcoming: rest, history };
}

/**
 * Goes back to the last played entry. The current one, if any, becomes the next upcoming.
 * @throws {AppError} `NO_PREVIOUS_TRACK` when the history is empty.
 */
export function rewind(state: QueueState): QueueState {
	const previous = state.history.at(-1);
	if (previous === undefined) throw new AppError('NO_PREVIOUS_TRACK', 'history is empty');

	const upcoming = state.current === null ? state.upcoming : [state.current, ...state.upcoming];
	return { ...state, current: previous, upcoming, history: state.history.slice(0, -1) };
}

function indexOfEntry(state: QueueState, entryId: string): number {
	const index = state.upcoming.findIndex((entry) => entry.entryId === entryId);
	if (index === -1) throw new AppError('QUEUE_ENTRY_NOT_FOUND', `no upcoming entry ${entryId}`);
	return index;
}

/**
 * Removes an upcoming entry. To drop the current one, skip it.
 * @throws {AppError} `QUEUE_ENTRY_NOT_FOUND`.
 */
export function remove(state: QueueState, entryId: string): QueueState {
	const index = indexOfEntry(state, entryId);
	return { ...state, upcoming: state.upcoming.toSpliced(index, 1) };
}

/**
 * Moves an upcoming entry to `toIndex`, clamped to the queue bounds.
 * @throws {AppError} `QUEUE_ENTRY_NOT_FOUND`.
 */
export function move(state: QueueState, entryId: string, toIndex: number): QueueState {
	const from = indexOfEntry(state, entryId);
	const entry = state.upcoming[from];
	if (entry === undefined) return state;

	const without = state.upcoming.toSpliced(from, 1);
	const to = Math.min(Math.max(Math.trunc(toIndex), 0), without.length);
	return { ...state, upcoming: without.toSpliced(to, 0, entry) };
}

/** Shuffles the upcoming entries (Fisher-Yates). `random` returns a number in [0, 1). */
export function shuffle(state: QueueState, random: () => number = Math.random): QueueState {
	const upcoming = [...state.upcoming];
	for (let i = upcoming.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		const a = upcoming[i];
		const b = upcoming[j];
		if (a === undefined || b === undefined) continue;
		upcoming[i] = b;
		upcoming[j] = a;
	}
	return { ...state, upcoming };
}

/** Removes every upcoming entry. The current one keeps playing. */
export function clearUpcoming(state: QueueState): QueueState {
	return { ...state, upcoming: [] };
}

export function setLoop(state: QueueState, loop: LoopMode): QueueState {
	return { ...state, loop };
}

/** Empties the queue and its history, keeping the loop mode. */
export function resetQueue(state: QueueState): QueueState {
	return { ...EMPTY_QUEUE, loop: state.loop };
}
