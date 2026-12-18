import { effectPresetOf } from '#lib/types/effects.ts';
import { presetOf } from '#lib/types/equalizer.ts';
import type { PlayerSnapshot } from '#lib/types/player.ts';

/** The settings the player bar keeps in its "sound and playback" menu, out of sight. */
export type PlaybackSettings = Pick<PlayerSnapshot, 'equalizer' | 'effects' | 'sleep'>;

/**
 * Whether any setting in that menu is away from its default: an equalizer that is not flat,
 * an effect, or a running sleep timer. The menu's button lights up then, so a changed sound or a
 * bot about to leave is not hidden. Autoplay does not count: it changes what plays next, not how.
 */
export function hasSettingsOn(settings: PlaybackSettings): boolean {
	return (
		presetOf(settings.equalizer) !== 'flat' ||
		effectPresetOf(settings.effects) !== 'normal' ||
		settings.sleep !== null
	);
}
