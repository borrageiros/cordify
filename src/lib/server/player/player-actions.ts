import type { PlayerService } from './player-service.ts';
import type { PlayerAction } from '#lib/types/player-actions.ts';
import type { Requester, Track } from '#lib/types/player.ts';

/** Turns the track ids the web sends into tracks the server issued. */
export interface TrackResolver {
	/** @throws {AppError} `TRACK_EXPIRED` for an id it does not know. */
	resolve(ids: readonly string[]): Track[];
}

export interface ActionRequest {
	readonly guildId: string;
	/** Channel the requester is allowed to control, from the access check. */
	readonly voiceChannelId: string;
	readonly requester: Requester;
}

/**
 * Runs a validated player action. Access must be checked before. `enqueue` may create the player;
 * every other action needs one and fails with `NOTHING_PLAYING` otherwise.
 */
export async function runPlayerAction(
	players: PlayerService,
	tracks: TrackResolver,
	action: PlayerAction,
	request: ActionRequest
): Promise<void> {
	if (action.type === 'enqueue') {
		const resolved = tracks.resolve(action.trackIds);
		await players.enqueue({ ...request, tracks: resolved, position: action.position });
		return;
	}

	const player = players.require(request.guildId);
	switch (action.type) {
		case 'pause':
			return player.pause();
		case 'resume':
			return player.resume();
		case 'skip':
			return player.skip();
		case 'previous':
			return player.previous();
		case 'stop':
			return player.stop();
		case 'leave':
			return players.leave(request.guildId, 'asked from the web');
		case 'seek':
			return player.seek(action.positionMs);
		case 'volume':
			return player.setVolume(action.volume);
		case 'equalizer':
			return player.setEqualizer(action.equalizer);
		case 'effects':
			return player.setEffects(action.effects);
		case 'sleep':
			return player.setSleepTimer(action.choice);
		case 'loop':
			return player.setLoop(action.mode);
		case 'autoplay':
			return player.setAutoplay(action.enabled);
		case 'shuffle':
			return player.shuffle();
		case 'move':
			return player.move(action.entryId, action.toIndex);
		case 'remove':
			return player.remove(action.entryId);
		case 'jump':
			return player.jumpTo(action.entryId);
		case 'clear':
			return player.clear();
	}
}
