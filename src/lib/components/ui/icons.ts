/** Icon shapes on a 24×24 grid. Filled icons use `fill`; the rest are drawn with strokes. */
export const ICONS = {
	play: { d: 'M7 4.5v15l12.5-7.5z', filled: true },
	pause: { d: 'M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z', filled: true },
	next: { d: 'M5 5.5v13l9.5-6.5zM16.5 5h2.5v14h-2.5z', filled: true },
	previous: { d: 'M19 5.5v13L9.5 12zM5 5h2.5v14H5z', filled: true },
	stop: { d: 'M6 6h12v12H6z', filled: true },
	shuffle: { d: 'M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5', filled: false },
	repeat: {
		d: 'M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',
		filled: false
	},
	repeatOne: {
		d: 'M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3M11 10h1v4',
		filled: false
	},
	volume: { d: 'M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14', filled: false },
	trash: { d: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', filled: false },
	up: { d: 'M18 15l-6-6-6 6', filled: false },
	down: { d: 'M6 9l6 6 6-6', filled: false },
	search: { d: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5', filled: false },
	back: { d: 'M19 12H5M12 19l-7-7 7-7', filled: false },
	chevronRight: { d: 'M9 18l6-6-6-6', filled: false },
	queue: { d: 'M3 6h18M3 12h18M3 18h12', filled: false },
	playNext: { d: 'M3 6h13M3 12h9M3 18h9M16 15l5 3-5 3z', filled: false },
	queueAdd: { d: 'M3 6h13M3 12h13M3 18h8M18 15v6M15 18h6', filled: false },
	heart: {
		d: 'M12 20s-7-4.4-9.3-8.6C1.2 8.6 2.8 5 6.3 5c2 0 3.3 1.1 5.7 3.5C14.4 6.1 15.7 5 17.7 5c3.5 0 5.1 3.6 3.6 6.4C19 15.6 12 20 12 20z',
		filled: false
	},
	heartFilled: {
		d: 'M12 20s-7-4.4-9.3-8.6C1.2 8.6 2.8 5 6.3 5c2 0 3.3 1.1 5.7 3.5C14.4 6.1 15.7 5 17.7 5c3.5 0 5.1 3.6 3.6 6.4C19 15.6 12 20 12 20z',
		filled: true
	},
	playlistAdd: { d: 'M3 6h12M3 12h12M3 18h7M17 13v8M13 17h8', filled: false },
	library: { d: 'M4 4v16M9 4v16M14 4l6 16', filled: false },
	plus: { d: 'M12 5v14M5 12h14', filled: false },
	edit: { d: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4', filled: false },
	autoplay: {
		d: 'M6 8a4 4 0 1 0 0 8c2 0 3.5-1.5 6-4s4-4 6-4a4 4 0 1 1 0 8c-2 0-3.5-1.5-6-4S8 8 6 8z',
		filled: false
	},
	close: { d: 'M6 6l12 12M18 6L6 18', filled: false },
	music: {
		d: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
		filled: false
	},
	/** Six dots, drawn as zero-length strokes with round caps. */
	grip: { d: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', filled: false },
	/** Three dots in a row, for a menu of more options. */
	more: { d: 'M5 12h.01M12 12h.01M19 12h.01', filled: false },
	check: { d: 'M5 12l5 5L20 7', filled: false },
	logout: { d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9', filled: false },
	stats: { d: 'M4 20V11M10 20V4M16 20v-6M21 20H3', filled: false },
	radio: {
		d: 'M12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM16.24 7.76a6 6 0 0 1 0 8.48M7.76 16.24a6 6 0 0 1 0-8.48M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14',
		filled: false
	},
	shield: { d: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z', filled: false },
	microphone: {
		d: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3',
		filled: false
	},
	moon: { d: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z', filled: false },
	effects: {
		d: 'M10 3l1.8 4.7L16.5 9.5l-4.7 1.8L10 16l-1.8-4.7L3.5 9.5l4.7-1.8zM18 14l.9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9z',
		filled: false
	},
	equalizer: {
		d: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
		filled: false
	},
	power: { d: 'M12 3v9M18.4 6.6a9 9 0 1 1-12.8 0', filled: false },
	help: {
		d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
		filled: false
	},
	copy: {
		d: 'M11 9h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
		filled: false
	},
	settings: {
		d: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
		filled: false
	},
	globe: {
		d: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
		filled: false
	}
} as const satisfies Record<string, { d: string; filled: boolean }>;

export type IconName = keyof typeof ICONS;
