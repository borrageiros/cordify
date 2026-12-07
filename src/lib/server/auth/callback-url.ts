/** OAuth redirect URI for the app at `origin`. Must be listed in the Discord Developer Portal. */
export function callbackUrl(origin: string): string {
	return `${origin}/auth/callback`;
}
