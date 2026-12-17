import { describe, expect, it } from 'vitest';
import { externalLinkUrl } from './external-link.ts';

const ORIGIN = 'https://123.discordsays.com';
const PUBLIC_URL = 'https://cordify.test';

describe('externalLinkUrl', () => {
	it('opens other sites as they are', () => {
		expect(externalLinkUrl('https://www.youtube.com/watch?v=1', ORIGIN, PUBLIC_URL)).toBe(
			'https://www.youtube.com/watch?v=1'
		);
	});

	it('opens pages of the app on the public web app', () => {
		expect(externalLinkUrl('/invite?x=1#top', ORIGIN, PUBLIC_URL)).toBe(
			'https://cordify.test/invite?x=1#top'
		);
		expect(externalLinkUrl(`${ORIGIN}/stats`, ORIGIN, PUBLIC_URL)).toBe(
			'https://cordify.test/stats'
		);
	});

	it('has nowhere to open pages of the app without a public URL', () => {
		expect(externalLinkUrl('/invite', ORIGIN, null)).toBeNull();
	});

	it('ignores links that are not http(s)', () => {
		expect(externalLinkUrl('mailto:someone@example.com', ORIGIN, PUBLIC_URL)).toBeNull();
	});
});
