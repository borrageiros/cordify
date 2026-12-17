import type { patchUrlMappings } from '@discord/embedded-app-sdk';

/** The SDK does not export its mapping type. */
type Mapping = Parameters<typeof patchUrlMappings>[0][number];

/**
 * Hosts of the cover art the Lavalink sources return, each behind a path of the Discord proxy.
 * Inside an Activity the browser can only reach `<client id>.discordsays.com`, so every one
 * must also be listed, with the same prefix and target, under Activities > URL Mappings in
 * the Developer Portal. Discord avatars and guild icons need none: they bypass the proxy.
 */
export const ACTIVITY_URL_MAPPINGS: readonly Mapping[] = [
	{ prefix: '/img/ytimg', target: 'i.ytimg.com' },
	{ prefix: '/img/scdn', target: 'i.scdn.co' },
	{ prefix: '/img/tidal', target: 'resources.tidal.com' },
	{ prefix: '/img/deezer-cdn', target: 'cdn-images.dzcdn.net' },
	{ prefix: '/img/deezer-ecdn', target: 'e-cdns-images.dzcdn.net' },
	{ prefix: '/img/sndcdn', target: 'i1.sndcdn.com' }
];
