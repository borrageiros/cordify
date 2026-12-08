/**
 * Turns the app's five-band equalizer into Lavalink's fifteen bands (25 Hz to 16 kHz). Each app
 * band drives three neighbouring Lavalink bands: bass is 25–63 Hz, low mids 100–250 Hz, mids
 * 400 Hz–1 kHz, high mids 1.6–4 kHz and treble 6.3–16 kHz.
 */
import type { EQBand } from 'lavalink-client';
import { EQUALIZER_BANDS, type Equalizer } from '#lib/types/equalizer.ts';

/** Lavalink bands each app band covers. */
const BANDS_PER_APP_BAND = 3;
/**
 * Lavalink gain per app level. Gains go from -0.25 (muted) to 1, and 0.25 already doubles a
 * band, so the top level (5) gives 0.2: clearly audible, without clipping.
 */
const GAIN_PER_LEVEL = 0.04;

/** All fifteen Lavalink bands for `equalizer`, flat ones included, so it replaces the last one. */
export function toLavalinkBands(equalizer: Equalizer): EQBand[] {
	return EQUALIZER_BANDS.flatMap((appBand, index) =>
		Array.from({ length: BANDS_PER_APP_BAND }, (_, offset) => ({
			band: index * BANDS_PER_APP_BAND + offset,
			gain: equalizer[appBand] * GAIN_PER_LEVEL
		}))
	);
}
