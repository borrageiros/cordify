import { logger } from '../logger.ts';
import { singleton } from '../singleton.ts';
import { NodeDirectory } from './node-directory.ts';
import { createNodeProbe } from './probe.ts';
import { appujetProvider } from './providers/appujet.ts';
import type { NodeProvider } from './providers/node-provider.ts';

/** Every list nodes are discovered from. */
export const NODE_PROVIDERS: readonly NodeProvider[] = [appujetProvider];

/** The app-wide node directory. Call `start()` once at startup. */
export function getNodeDirectory(): NodeDirectory {
	return singleton(
		'nodeDirectory',
		() =>
			new NodeDirectory({
				providers: NODE_PROVIDERS,
				probe: createNodeProbe(fetch),
				fetcher: fetch,
				logger
			})
	);
}
