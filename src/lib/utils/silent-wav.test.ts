import { describe, expect, it } from 'vitest';
import { silentWav } from './silent-wav.ts';

const text = (bytes: Uint8Array, from: number, to: number): string =>
	String.fromCharCode(...bytes.subarray(from, to));

describe('silentWav', () => {
	it('writes a valid WAV header for the requested length', () => {
		const wav = silentWav(2);
		const view = new DataView(wav.buffer);
		expect(text(wav, 0, 4)).toBe('RIFF');
		expect(text(wav, 8, 12)).toBe('WAVE');
		expect(text(wav, 36, 40)).toBe('data');
		expect(view.getUint32(24, true)).toBe(8000);
		expect(view.getUint32(40, true)).toBe(16000);
		expect(view.getUint32(4, true)).toBe(wav.length - 8);
	});

	it('fills the samples with the 8-bit silence level', () => {
		const samples = silentWav(1).subarray(44);
		expect(samples.every((sample) => sample === 0x80)).toBe(true);
	});
});
