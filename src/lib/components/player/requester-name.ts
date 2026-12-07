import type { LocaleState } from '#lib/i18n/locale-state.svelte.ts';
import { AUTOPLAY_REQUESTER, type Requester } from '#lib/types/player.ts';

/** Who added a track, as shown: autoplay gets a translated name instead of its fixed one. */
export function requesterName(requester: Requester, t: LocaleState['t']): string {
	return requester.id === AUTOPLAY_REQUESTER.id
		? t('web.player.autoplayRequester')
		: requester.displayName;
}
