import { describe, expect, it } from 'vitest';
import { webUrlOrNull } from './web-url.ts';

describe('webUrlOrNull', () => {
	it('keeps http and https URLs', () => {
		expect(webUrlOrNull('https://youtu.be/x')).toBe('https://youtu.be/x');
		expect(webUrlOrNull('http://example.com/a.jpg')).toBe('http://example.com/a.jpg');
	});

	it('drops other schemes, relative and missing values', () => {
		expect(webUrlOrNull('javascript:alert(1)')).toBeNull();
		expect(webUrlOrNull('data:text/html,hi')).toBeNull();
		expect(webUrlOrNull('/relative')).toBeNull();
		expect(webUrlOrNull('')).toBeNull();
		expect(webUrlOrNull(undefined)).toBeNull();
	});
});
