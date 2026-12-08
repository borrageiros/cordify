/**
 * Builds a silent WAV file. Browsers only show the Media Session controls while the page plays
 * audio, and here the music plays in Discord, not in the page: looping this silence keeps the
 * controls up. Android hides them for media shorter than five seconds, hence the length.
 */

const SAMPLE_RATE = 8000;
const BYTES_PER_SAMPLE = 1;
const CHANNELS = 1;
const BITS_PER_SAMPLE = 8 * BYTES_PER_SAMPLE;
/** 8-bit PCM is unsigned, so silence is the midpoint, not zero. */
const SILENCE = 0x80;
const HEADER_BYTES = 44;
const FMT_CHUNK_BYTES = 16;
const PCM_FORMAT = 1;

/** Long enough for Android to show the controls. */
export const SILENCE_SECONDS = 10;

/** A mono, 8 kHz, 8-bit PCM WAV file of `seconds` of silence. */
export function silentWav(seconds: number = SILENCE_SECONDS): Uint8Array<ArrayBuffer> {
	const dataBytes = Math.round(seconds * SAMPLE_RATE) * BYTES_PER_SAMPLE * CHANNELS;
	const bytes = new Uint8Array(HEADER_BYTES + dataBytes);
	const view = new DataView(bytes.buffer);
	const ascii = (offset: number, text: string): void => {
		for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
	};

	ascii(0, 'RIFF');
	view.setUint32(4, HEADER_BYTES - 8 + dataBytes, true);
	ascii(8, 'WAVE');
	ascii(12, 'fmt ');
	view.setUint32(16, FMT_CHUNK_BYTES, true);
	view.setUint16(20, PCM_FORMAT, true);
	view.setUint16(22, CHANNELS, true);
	view.setUint32(24, SAMPLE_RATE, true);
	view.setUint32(28, SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE, true);
	view.setUint16(32, CHANNELS * BYTES_PER_SAMPLE, true);
	view.setUint16(34, BITS_PER_SAMPLE, true);
	ascii(36, 'data');
	view.setUint32(40, dataBytes, true);
	bytes.fill(SILENCE, HEADER_BYTES);
	return bytes;
}
