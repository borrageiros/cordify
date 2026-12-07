/** Helpers for embed tests. Only imported by tests. */
import type { Translate } from './embed-style.ts';
import { translate } from '#lib/i18n/translate.ts';

/** Translates into English, the source dictionary. */
export const t: Translate = (key, params) => translate('en', key, params);
