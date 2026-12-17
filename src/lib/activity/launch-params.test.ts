import { describe, expect, it } from 'vitest';
import { isActivityLaunch } from './launch-params.ts';

describe('isActivityLaunch', () => {
	it('recognizes the parameters Discord adds when it opens the Activity', () => {
		expect(isActivityLaunch(new URL('https://app.test/?frame_id=1&instance_id=2'))).toBe(true);
	});

	it('is false for a visit to the web', () => {
		expect(isActivityLaunch(new URL('https://app.test/?error=LOGIN_FAILED'))).toBe(false);
	});
});
