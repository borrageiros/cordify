import { describe, expect, it } from 'vitest';
import { parseAppujetNodes } from './appujet.ts';

const validEntry = {
	'unique-id': 'node-a',
	identifier: 'node-a',
	host: 'a.example.com',
	port: 443,
	password: 'pass',
	secure: true,
	version: 'v4'
};

describe('parseAppujetNodes', () => {
	it('maps v4 entries to candidates', () => {
		expect(parseAppujetNodes([validEntry])).toEqual([
			{ id: 'a.example.com:443', host: 'a.example.com', port: 443, password: 'pass', secure: true }
		]);
	});

	it('drops entries that are not v4', () => {
		expect(parseAppujetNodes([{ ...validEntry, version: 'v3' }])).toEqual([]);
		expect(parseAppujetNodes([{ ...validEntry, version: 'unknown' }])).toEqual([]);
	});

	it('drops invalid entries and keeps the valid ones', () => {
		const nodes = parseAppujetNodes([{ ...validEntry, port: 'not a port' }, null, validEntry]);
		expect(nodes).toHaveLength(1);
	});

	it('throws when the body is not a list', () => {
		expect(() => parseAppujetNodes({ nodes: [] })).toThrow();
	});
});
