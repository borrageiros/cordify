import { ButtonStyle, type APIButtonComponentWithCustomId } from 'discord.js';
import { describe, expect, it } from 'vitest';
import { t } from '../embeds/test-helpers.ts';
import {
	PANEL_CONTROLS,
	panelComponents,
	panelCustomId,
	parsePanelCustomId
} from './panel-buttons.ts';
import { LAUNCH_ACTIVITY_CUSTOM_ID } from './web-link.ts';
import { snapshot } from '#lib/server/player/test-helpers.ts';

const WEB_URL = 'https://cordify.example.com/guilds/g';

function controls(state: Parameters<typeof panelComponents>[0]): APIButtonComponentWithCustomId[] {
	const [row] = panelComponents(state, null, t);
	return (row?.toJSON().components ?? []) as APIButtonComponentWithCustomId[];
}

describe('panel buttons', () => {
	it('round-trips every control through its custom id, and ignores others', () => {
		for (const control of PANEL_CONTROLS)
			expect(parsePanelCustomId(panelCustomId(control))).toBe(control);
		expect(parsePanelCustomId('panel:explode')).toBeUndefined();
		expect(parsePanelCustomId('other:skip')).toBeUndefined();
	});

	it('shows the controls while a track is loaded, adapting to the state', () => {
		const playing = controls(snapshot('now'));
		expect(playing.map((button) => button.custom_id)).toEqual(PANEL_CONTROLS.map(panelCustomId));
		expect(playing[0]?.disabled).toBe(true);
		expect(playing[1]?.emoji?.name).toBe('⏸️');

		const paused = controls(
			snapshot('now', [], { status: 'paused', hasPrevious: true, loop: 'track' })
		);
		expect(paused[0]?.disabled).toBe(false);
		expect(paused[1]?.emoji?.name).toBe('▶️');
		expect(paused[4]).toMatchObject({ style: ButtonStyle.Success, emoji: { name: '🔂' } });
	});

	it('links to the web when there is a URL, also once the player is gone', () => {
		const rows = panelComponents(snapshot(null), WEB_URL, t);
		expect(rows).toHaveLength(1);
		expect(rows[0]?.toJSON().components[0]).toMatchObject({
			style: ButtonStyle.Link,
			url: WEB_URL
		});
		expect(panelComponents(snapshot('now'), null, t)).toHaveLength(1);
		expect(panelComponents(null, WEB_URL, t)).toHaveLength(1);
		expect(panelComponents(null, null, t)).toEqual([]);
	});

	it('offers the Activity beside the web link when Activities are enabled', () => {
		const rows = panelComponents(snapshot('now'), WEB_URL, t, true);
		const linkRow = rows.at(-1)?.toJSON().components ?? [];
		expect(linkRow).toMatchObject([
			{ style: ButtonStyle.Link },
			{ custom_id: LAUNCH_ACTIVITY_CUSTOM_ID }
		]);
		expect(panelComponents(null, null, t, true)).toHaveLength(1);
	});
});
