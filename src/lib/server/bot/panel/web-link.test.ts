import { ButtonStyle, type APIButtonComponentWithURL } from 'discord.js';
import { describe, expect, it } from 'vitest';
import { t } from '../embeds/test-helpers.ts';
import { webLinkRows } from './web-link.ts';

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
});
