/**
 * Where a link goes when it leaves the Activity. Inside Discord's iframe a link cannot open a
 * tab, so the page asks Discord to open it in the browser instead. Pages of the app itself
 * (such as `/invite`) open on the public web app, since the Activity's own host only works
 * inside Discord.
 * @param pageOrigin the Activity's origin (`<client id>.discordsays.com`).
 * @param publicUrl the web app's public URL, without a trailing slash, or `null` without one.
 * @returns the URL to open, or `null` when there is none: a page of the app without a public
 *   URL, or a link that is not http(s).
 */
export function externalLinkUrl(
	href: string,
	pageOrigin: string,
	publicUrl: string | null
): string | null {
	const url = new URL(href, pageOrigin);
	if (url.origin === pageOrigin) {
		return publicUrl === null ? null : `${publicUrl}${url.pathname}${url.search}${url.hash}`;
	}
	return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
}
