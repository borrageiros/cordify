/**
 * Whether the app runs inside a Discord Activity, and the SDK connection when it does. Set by
 * the Activity's launch page; for a visit to the web it stays empty.
 */
import type { DiscordSDK } from '@discord/embedded-app-sdk';
import { createContext } from 'svelte';
import { connectActivity } from './connect-activity.ts';
import { externalLinkUrl } from './external-link.ts';

export class ActivityState {
	#sdk = $state.raw<DiscordSDK | null>(null);
	#publicUrl: string | null = null;

	/** Inside Discord: hides what makes no sense there, such as signing out. */
	readonly isEmbedded = $derived(this.#sdk !== null);

	/**
	 * Connects to Discord and signs in (see `connectActivity`).
	 * @param publicUrl the web app's public URL, where links to the app's own pages open.
	 * @returns the guild the Activity was opened in, or `null` in a DM.
	 */
	async start(clientId: string, publicUrl: string | null): Promise<string | null> {
		const sdk = await connectActivity(clientId);
		this.#publicUrl = publicUrl;
		this.#sdk = sdk;
		return sdk.guildId;
	}

	/** Opens a link in the browser through Discord, which asks the user first. */
	openExternal(href: string): void {
		const sdk = this.#sdk;
		const url = externalLinkUrl(href, location.origin, this.#publicUrl);
		if (sdk === null || url === null) return;
		sdk.commands.openExternalLink({ url }).catch(() => {
			// Discord shows its own message when it cannot open the link; there is nothing to log to.
		});
	}
}

export const [getActivity, setActivity] = createContext<ActivityState>();
