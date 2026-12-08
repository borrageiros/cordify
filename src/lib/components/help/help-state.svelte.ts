/**
 * Whether the Discord commands panel is open. It is one panel for the whole app, opened from the
 * profile menu and from a server's header, so its state is shared through context.
 */
import { createContext } from 'svelte';

export class HelpState {
	isOpen = $state(false);

	readonly open = (): void => {
		this.isOpen = true;
	};

	readonly close = (): void => {
		this.isOpen = false;
	};
}

export const [getHelp, setHelp] = createContext<HelpState>();
