import { describe, expect, it } from 'vitest';
import { mergeCandidates } from './candidates.ts';
import { candidate } from './test-helpers.ts';

describe('mergeCandidates', () => {
	it('keeps the first candidate when the same id appears in several lists', () => {
		const first = candidate('a.example.com', { password: 'first' });
		const second = candidate('a.example.com', { password: 'second' });

		expect(mergeCandidates([[first], [second]])).toEqual([first]);
	});

	it('drops the non-secure entry of a host that is also listed with TLS', () => {
		const secure = candidate('a.example.com');
		const insecure = candidate('a.example.com', { port: 80, secure: false });

		expect(mergeCandidates([[insecure, secure]])).toEqual([secure]);
	});

	it('keeps non-secure hosts that have no secure entry', () => {
		const insecure = candidate('b.example.com', { port: 2333, secure: false });
		expect(mergeCandidates([[insecure]])).toEqual([insecure]);
	});
});
