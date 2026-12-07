/** Node provider for the appujet/lavalink-list REST API (https://github.com/appujet/lavalink-list). */
import { z } from 'zod';
import { nodeId, type NodeCandidate } from '../node.ts';
import type { NodeProvider } from './node-provider.ts';

const APPUJET_URL = 'https://lavalink-list.ajieblogs.eu.org/All';
const FETCH_TIMEOUT_MS = 10_000;

const entrySchema = z.object({
	host: z.string().min(1),
	port: z.number().int().min(1).max(65_535),
	password: z.string(),
	secure: z.boolean(),
	version: z.string()
});

/** Parses the API response into v4 candidates, dropping entries that do not match the schema. */
export function parseAppujetNodes(body: unknown): NodeCandidate[] {
	const entries = z.array(z.unknown()).parse(body);
	return entries.flatMap((raw) => {
		const entry = entrySchema.safeParse(raw);
		if (!entry.success || entry.data.version !== 'v4') return [];
		const { host, port, password, secure } = entry.data;
		return [{ id: nodeId(host, port), host, port, password, secure }];
	});
}

export const appujetProvider: NodeProvider = {
	name: 'appujet',
	async fetchNodes(fetcher) {
		const response = await fetcher(APPUJET_URL, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
		if (!response.ok) throw new Error(`appujet list responded ${String(response.status)}`);
		return parseAppujetNodes(await response.json());
	}
};
