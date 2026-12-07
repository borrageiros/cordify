import { logger } from '../logger.ts';
import { singleton } from '../singleton.ts';
import { PlayerRegistry } from './player-registry.ts';

/** The app-wide player registry. */
export function getPlayerRegistry(): PlayerRegistry {
	return singleton('players', () => new PlayerRegistry(logger));
}
