/**
 * Audio effects as the app sees it: speed and pitch, with named presets over them, like the
 * equalizer. Shared by the player, the bot and the web. Speed and pitch are
 * percentages; the audio backend turns them into its filters (`lavalink/effect-filters.ts`).
 */
import { z } from 'zod';

/** Range and step of speed and pitch, in percent of the original. */
export const MIN_EFFECT_PERCENT = 50;
export const MAX_EFFECT_PERCENT = 200;
export const EFFECT_PERCENT_STEP = 5;
/** Speed and pitch that leave a track as it is. */
export const NORMAL_PERCENT = 100;

const percentSchema = z
	.number()
	.int()
	.min(MIN_EFFECT_PERCENT)
	.max(MAX_EFFECT_PERCENT)
	.multipleOf(EFFECT_PERCENT_STEP);

export const effectsSchema = z.object({
	/** How fast the track plays. Changes how long it lasts too. */
	speed: percentSchema,
	/** How high it sounds, independently of the speed. */
	pitch: percentSchema
});
export type Effects = z.infer<typeof effectsSchema>;

export const EFFECT_PRESETS = ['normal', 'nightcore', 'vaporwave'] as const;
export const effectPresetSchema = z.enum(EFFECT_PRESETS);
export type EffectPreset = z.infer<typeof effectPresetSchema>;

/** The values of each preset. `normal` changes nothing, and is what a new player starts with. */
export const PRESET_EFFECTS: Readonly<Record<EffectPreset, Effects>> = {
	normal: { speed: NORMAL_PERCENT, pitch: NORMAL_PERCENT },
	nightcore: { speed: 130, pitch: 130 },
	vaporwave: { speed: 80, pitch: 80 }
};

export const NORMAL_EFFECTS = PRESET_EFFECTS.normal;

/** The preset `effects` matches exactly, or `null` when they were set by hand. */
export function effectPresetOf(effects: Effects): EffectPreset | null {
	return (
		EFFECT_PRESETS.find((preset) => {
			const values = PRESET_EFFECTS[preset];
			return values.speed === effects.speed && values.pitch === effects.pitch;
		}) ?? null
	);
}

/**
 * How many milliseconds of the track play per real millisecond. Positions advance at this rate,
 * on the server and in the browser, so the progress bar keeps up with a sped-up track.
 */
export function playbackRate(effects: Effects): number {
	return effects.speed / NORMAL_PERCENT;
}
