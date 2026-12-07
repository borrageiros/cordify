import type { en } from './dictionaries/en.ts';

type Widen<T> = { readonly [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };

/** Shape every dictionary must match: the keys of `en`, with any string as value. */
export type Dictionary = Widen<typeof en>;

type Leaves<T, Prefix extends string = ''> = {
	[K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : Leaves<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

/** Dot-separated path to any message, such as `errors.INTERNAL`. */
export type MessageKey = Leaves<Dictionary>;
