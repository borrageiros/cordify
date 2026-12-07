/**
 * Language tags of an `Accept-Language` header, most preferred first.
 * Used on the server, which has no access to the browser's saved preference.
 */
export function parseAcceptLanguage(header: string | null): string[] {
	if (header === null) return [];
	return header
		.split(',')
		.map((part) => {
			const [tag = '', ...params] = part.trim().split(';');
			const quality = params.find((param) => param.trim().startsWith('q='));
			const q = quality === undefined ? 1 : Number(quality.trim().slice(2));
			return { tag: tag.trim(), q: Number.isNaN(q) ? 0 : q };
		})
		.filter((entry) => entry.tag !== '' && entry.tag !== '*' && entry.q > 0)
		.toSorted((a, b) => b.q - a.q)
		.map((entry) => entry.tag);
}
