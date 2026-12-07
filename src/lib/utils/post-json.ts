import { webErrorSchema, type WebError } from '#lib/types/errors.ts';

export type PostResult =
	{ readonly ok: true; readonly body: unknown } | { readonly ok: false; readonly error: WebError };

const NETWORK_ERROR: WebError = { code: 'INTERNAL', params: {} };

/**
 * POSTs `body` as JSON to one of the app's endpoints. Never throws: a failure, including a
 * network error, comes back as the `WebError` to show.
 */
export async function postJson(url: string, body: unknown): Promise<PostResult> {
	let response: Response;
	try {
		response = await fetch(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(body)
		});
	} catch {
		// Offline or the server is down: the UI shows a generic error; there is nothing to log to.
		return { ok: false, error: NETWORK_ERROR };
	}

	const json: unknown = response.status === 204 ? null : await response.json().catch(() => null);
	if (response.ok) return { ok: true, body: json };
	const error = webErrorSchema.safeParse(json);
	return { ok: false, error: error.success ? error.data : NETWORK_ERROR };
}
