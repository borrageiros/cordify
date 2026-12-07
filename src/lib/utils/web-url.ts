const WEB_PROTOCOLS: ReadonlySet<string> = new Set(['http:', 'https:']);

/**
 * Returns `value` if it is an absolute http(s) URL, otherwise `null`. Use it on URLs from
 * untrusted sources (public Lavalink nodes) before they reach a link or an image, so a
 * `javascript:` or `data:` URL can never be rendered.
 */
export function webUrlOrNull(value: string | null | undefined): string | null {
	if (value === null || value === undefined || !URL.canParse(value)) return null;
	return WEB_PROTOCOLS.has(new URL(value).protocol) ? value : null;
}
