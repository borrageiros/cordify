import {
	ButtonStyle,
	type APIButtonComponentWithCustomId,
	type APIButtonComponentWithURL
} from 'discord.js';
import { describe, expect, it } from 'vitest';
import { t } from '../embeds/test-helpers.ts';
import { LAUNCH_ACTIVITY_CUSTOM_ID, webLinkRows } from './web-link.ts';

describe('webLinkRows', () => {
	it('is one row with a link button to the page', () => {
		const rows = webLinkRows('https://cordify.test/guilds/1', t).map((row) => row.toJSON());
		expect(rows).toHaveLength(1);
		const [button] = rows[0]?.components ?? [];
		expect(button).toMatchObject({
			style: ButtonStyle.Link,
			url: 'https://cordify.test/guilds/1',
			label: 'Open in Cordify'
		} satisfies Partial<APIButtonComponentWithURL>);
	});

	it('is nothing without a public URL', () => {
		expect(webLinkRows(null, t)).toEqual([]);
	});

	it('adds the button that launches the Activity beside the link when Activities are enabled', () => {
		const rows = webLinkRows('https://cordify.test/guilds/1', t, true).map((row) => row.toJSON());
		expect(rows).toHaveLength(1);
		const [link, activity] = rows[0]?.components ?? [];
		expect(link).toMatchObject({ style: ButtonStyle.Link });
		expect(activity).toMatchObject({
			style: ButtonStyle.Secondary,
			custom_id: LAUNCH_ACTIVITY_CUSTOM_ID,
			label: 'Open in Discord'
		} satisfies Partial<APIButtonComponentWithCustomId>);
	});

	it('keeps the Activity button without a public URL', () => {
		const rows = webLinkRows(null, t, true).map((row) => row.toJSON());
		expect(rows[0]?.components).toMatchObject([{ custom_id: LAUNCH_ACTIVITY_CUSTOM_ID }]);
	});
});
