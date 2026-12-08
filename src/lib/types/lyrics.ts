/** Song lyrics as the web and the bot show them. Found by `lib/server/lyrics/`, from LRCLIB. */

/** A line of synced lyrics and when it starts, in track time. An empty text is a pause. */
export interface LyricsLine {
	readonly timeMs: number;
	readonly text: string;
}

export type Lyrics =
	/** Lines with times, so the current one can follow the song. */
	| { readonly kind: 'synced'; readonly lines: readonly LyricsLine[] }
	/** Only the text, without times. */
	| { readonly kind: 'plain'; readonly lines: readonly string[] }
	| { readonly kind: 'instrumental' }
	| { readonly kind: 'notFound' };

/** What a lyrics page gets: the lyrics, or `unavailable` when the lyrics service failed. */
export type LyricsResult = Lyrics | { readonly kind: 'unavailable' };

/** The text of each line, whichever kind they are. Empty for lyrics without lines. */
export function lyricsText(lyrics: Lyrics): readonly string[] {
	if (lyrics.kind === 'synced') return lyrics.lines.map((line) => line.text);
	if (lyrics.kind === 'plain') return lyrics.lines;
	return [];
}
