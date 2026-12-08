/**
 * The artist behind a track's author, as sources name it. YouTube authors are often channels
 * ("Artist - Topic", "ArtistVEVO") and Spotify ones list every artist ("A, B"); radios and
 * their labels need just the main artist.
 */

const CHANNEL_SUFFIXES = [/\s+-\s+topic$/i, /VEVO$/, /\s+(official|oficial)$/i];
const SEPARATORS = /\s*(?:,|&|\s+feat\.?\s+|\s+ft\.?\s+)\s*/i;

/** The main artist of `author`, without the channel decorations YouTube adds. */
export function artistName(author: string): string {
	const main = author.split(SEPARATORS)[0] ?? author;
	const clean = CHANNEL_SUFFIXES.reduce((name, suffix) => name.replace(suffix, ''), main).trim();
	return clean === '' ? author.trim() : clean;
}

/** Folds case, accents, spaces and punctuation, so "TaylorSwift" matches "Taylor Swift". */
function folded(name: string): string {
	return name
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]/gu, '');
}

/** Whether a track's `author` is (or includes) the artist `name`. */
export function isByArtist(author: string, name: string): boolean {
	const artist = folded(name);
	if (artist === '') return false;
	return folded(artistName(author)) === artist || folded(author).includes(artist);
}
