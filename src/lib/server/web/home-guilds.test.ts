import { describe, expect, it } from 'vitest';
import { entry, snapshot as snapshotOf } from '../player/test-helpers.ts';
import { activityOf, homeGuilds } from './home-guilds.ts';
import type { PlayerSnapshot, PlayerStatus } from '#lib/types/player.ts';

function snapshot(status: PlayerStatus, title: string | null): PlayerSnapshot {
	return snapshotOf(title, [], {
		status,
		current: title === null ? null : entry(title, { artworkUrl: 'cover.jpg' })
	});
}

const guild = (id: string) => ({ id, name: id, iconUrl: null });

describe('activityOf', () => {
	it('is silent without a player, or with nothing loaded', () => {
		expect(activityOf(undefined)).toEqual({ kind: 'silent' });
		expect(activityOf(snapshot('idle', null))).toEqual({ kind: 'silent' });
	});

	it('describes the current track and whether it is paused', () => {
		expect(activityOf(snapshot('paused', 'Song'))).toMatchObject({
			kind: 'paused',
			title: 'Song',
			artworkUrl: 'cover.jpg'
		});
		expect(activityOf(snapshot('playing', 'Song')).kind).toBe('playing');
	});
});

describe('homeGuilds', () => {
	it('puts playing servers first, then paused, keeping the order within each group', () => {
		const snapshots = new Map([
			['b', snapshot('paused', 'B')],
			['c', snapshot('playing', 'C')],
			['e', snapshot('playing', 'E')]
		]);
		const guilds = ['a', 'b', 'c', 'd', 'e'].map(guild);
		expect(homeGuilds(guilds, (id) => snapshots.get(id)).map(({ id }) => id)).toEqual([
			'c',
			'e',
			'b',
			'a',
			'd'
		]);
	});
});
