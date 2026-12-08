/**
 * Talks to LRCLIB (https://lrclib.net), a free lyrics database without API keys. It asks
 * clients to name themselves in the User-Agent; identified clients get a higher rate limit.
 */
import { z } from 'zod';
import { AppError } from '../errors.ts';
import { APP_NAME } from '#lib/brand.ts';

const BASE_URL = 'https://lrclib.net/api';
const TIMEOUT_MS = 5_000;
const NOT_FOUND = 404;

/** A lyrics record, with the fields this app uses. */
export const lrclibRecordSchema = z.object({
	trackName: z.string(),
	artistName: z.string(),
	/** In seconds. */
	duration: z.number(),
	instrumental: z.boolean(),
	plainLyrics: z.string().nullable(),
	syncedLyrics: z.string().nullable()
});
export type LrclibRecord = z.infer<typeof lrclibRecordSchema>;

export interface LrclibSignature {
	readonly trackName: string;
	readonly artistName: string;
	/** In whole seconds. LRCLIB matches it within two seconds. */
	readonly durationSeconds?: number;
}

/** The two lookups the lyrics service uses. Faked in tests. */
export interface LyricsSource {
	/**
	 * The record for exactly this song, or `null` when LRCLIB has none.
	 * @throws {AppError} `LYRICS_UNAVAILABLE` when LRCLIB cannot be reached or fails.
	 */
	get(signature: LrclibSignature): Promise<LrclibRecord | null>;
	/**
	 * Up to twenty records matching free text.
	 * @throws {AppError} `LYRICS_UNAVAILABLE` as `get`.
	 */
	search(query: string): Promise<LrclibRecord[]>;
}

export class LrclibClient implements LyricsSource {
	readonly #userAgent: string;

	/** @param homepage where LRCLIB can learn about this app: its public address, if it has one. */
	constructor(homepage: string | undefined) {
		this.#userAgent = homepage === undefined ? APP_NAME : `${APP_NAME} (${homepage})`;
	}

	async get(signature: LrclibSignature): Promise<LrclibRecord | null> {
		const params = new URLSearchParams({
			track_name: signature.trackName,
			artist_name: signature.artistName
		});
		if (signature.durationSeconds !== undefined) {
			params.set('duration', String(signature.durationSeconds));
		}
		const body = await this.#request(`/get?${params.toString()}`);
		return body === null ? null : this.#parse(lrclibRecordSchema, body);
	}

	async search(query: string): Promise<LrclibRecord[]> {
		const body = await this.#request(`/search?${new URLSearchParams({ q: query }).toString()}`);
		return body === null ? [] : this.#parse(z.array(lrclibRecordSchema), body);
	}

	/** The JSON body, or `null` for a 404. */
	async #request(path: string): Promise<unknown> {
		let response: Response;
		try {
			response = await fetch(`${BASE_URL}${path}`, {
				headers: { 'User-Agent': this.#userAgent, Accept: 'application/json' },
				signal: AbortSignal.timeout(TIMEOUT_MS)
			});
		} catch (cause) {
			throw new AppError('LYRICS_UNAVAILABLE', 'lrclib unreachable', { cause });
		}
		if (response.status === NOT_FOUND) return null;
		if (!response.ok) {
			throw new AppError('LYRICS_UNAVAILABLE', `lrclib answered ${String(response.status)}`);
		}
		try {
			return await response.json();
		} catch (cause) {
			throw new AppError('LYRICS_UNAVAILABLE', 'lrclib sent invalid JSON', { cause });
		}
	}

	#parse<T>(schema: z.ZodType<T>, body: unknown): T {
		const result = schema.safeParse(body);
		if (!result.success) {
			throw new AppError('LYRICS_UNAVAILABLE', 'unexpected lrclib response', {
				cause: result.error
			});
		}
		return result.data;
	}
}
