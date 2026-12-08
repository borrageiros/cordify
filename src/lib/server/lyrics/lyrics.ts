import { PUBLIC_URL } from '$app/env/private';
import { singleton } from '../singleton.ts';
import { LrclibClient } from './lrclib-client.ts';
import { LyricsService } from './lyrics-service.ts';

/** The app-wide lyrics lookup, shared by the web and the bot so they share its cache. */
export function getLyrics(): LyricsService {
	return singleton('lyrics', () => new LyricsService(new LrclibClient(PUBLIC_URL)));
}
