/**
 * The equalizer as the app sees it: five bands with a level each, and named presets over them.
 * Shared by the player, the bot and the web. Levels are steps, not gains: the audio backend
 * turns them into whatever its filter takes (`lavalink/equalizer-bands.ts`).
 */
import { z } from 'zod';

/** From low to high frequencies. */
export const EQUALIZER_BANDS = ['bass', 'lowMid', 'mid', 'highMid', 'treble'] as const;
export type EqualizerBand = (typeof EQUALIZER_BANDS)[number];

/** Highest level of a band, up or down. Kept moderate so boosting never clips the sound. */
export const MAX_EQUALIZER_LEVEL = 5;

const levelSchema = z.number().int().min(-MAX_EQUALIZER_LEVEL).max(MAX_EQUALIZER_LEVEL);

export const equalizerSchema = z.object({
	bass: levelSchema,
	lowMid: levelSchema,
	mid: levelSchema,
	highMid: levelSchema,
	treble: levelSchema
} satisfies Record<EqualizerBand, typeof levelSchema>);
export type Equalizer = z.infer<typeof equalizerSchema>;

export const EQUALIZER_PRESETS = [
	'flat',
	'bass',
	'pop',
	'rock',
	'electronic',
	'classical',
	'vocal'
] as const;
export const equalizerPresetSchema = z.enum(EQUALIZER_PRESETS);
export type EqualizerPreset = z.infer<typeof equalizerPresetSchema>;

/** The levels of each preset. `flat` changes nothing, and is what a new player starts with. */
export const PRESET_LEVELS: Readonly<Record<EqualizerPreset, Equalizer>> = {
	flat: { bass: 0, lowMid: 0, mid: 0, highMid: 0, treble: 0 },
	bass: { bass: 5, lowMid: 3, mid: 0, highMid: 0, treble: 0 },
	pop: { bass: -1, lowMid: 2, mid: 3, highMid: 2, treble: -1 },
	rock: { bass: 3, lowMid: 1, mid: -1, highMid: 2, treble: 3 },
	electronic: { bass: 4, lowMid: 2, mid: 0, highMid: 1, treble: 3 },
	classical: { bass: 2, lowMid: 1, mid: 0, highMid: 1, treble: 2 },
	vocal: { bass: -2, lowMid: -1, mid: 3, highMid: 3, treble: 1 }
};

export const FLAT_EQUALIZER = PRESET_LEVELS.flat;

/** The preset `equalizer` matches exactly, or `null` when its levels were set by hand. */
export function presetOf(equalizer: Equalizer): EqualizerPreset | null {
	return (
		EQUALIZER_PRESETS.find((preset) =>
			EQUALIZER_BANDS.every((band) => PRESET_LEVELS[preset][band] === equalizer[band])
		) ?? null
	);
}
