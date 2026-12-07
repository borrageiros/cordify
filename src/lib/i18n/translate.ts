import type { Dictionary, MessageKey } from './dictionary.ts';
import { en } from './dictionaries/en.ts';
import { es } from './dictionaries/es.ts';
import type { Locale } from './locales.ts';

export const DICTIONARIES: Readonly<Record<Locale, Dictionary>> = { en, es };

/** Values for `{name}` placeholders in a message. */
export type MessageParams = Readonly<Record<string, string | number>>;

const PLACEHOLDER = /\{(\w+)\}/g;

/** Flattens a nested dictionary into a map from dot-separated keys to messages. */
export function flattenDictionary(
	node: unknown,
	prefix = '',
	out = new Map<string, string>()
): Map<string, string> {
	if (typeof node === 'string') {
		out.set(prefix, node);
	} else if (typeof node === 'object' && node !== null) {
		for (const [key, child] of Object.entries(node)) {
			flattenDictionary(child, prefix === '' ? key : `${prefix}.${key}`, out);
		}
	}
	return out;
}

/** Names of the `{name}` placeholders in a message, sorted. */
export function placeholdersOf(message: string): string[] {
	return Array.from(message.matchAll(PLACEHOLDER), (match) => match[1] ?? '').sort();
}

const MESSAGES: Readonly<Record<Locale, ReadonlyMap<string, string>>> = {
	en: flattenDictionary(en),
	es: flattenDictionary(es)
};

/**
 * Replaces `{name}` placeholders in `message` with `params`.
 * Placeholders without a value are left as they are, so a missing param is visible instead of silent.
 */
export function interpolate(message: string, params: MessageParams): string {
	return message.replace(PLACEHOLDER, (placeholder, name: string) => {
		const value = params[name];
		return value === undefined ? placeholder : String(value);
	});
}

/** Returns the message for `key` in `locale`, interpolated with `params`. Unknown keys return the key itself. */
export function translate(locale: Locale, key: MessageKey, params?: MessageParams): string {
	const message = MESSAGES[locale].get(key) ?? key;
	return params === undefined ? message : interpolate(message, params);
}
