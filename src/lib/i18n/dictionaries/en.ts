/** Source dictionary. Every other locale must have exactly the same keys and placeholders. */
export const en = {
	errors: {
		INTERNAL: 'Something went wrong. Please try again.',
		NOTHING_PLAYING: 'Nothing is playing right now.',
		NO_PREVIOUS_TRACK: 'There is no previous track.',
		NOT_SEEKABLE: 'This track cannot be seeked.',
		QUEUE_FULL: 'The queue is full ({max} tracks).',
		QUEUE_ENTRY_NOT_FOUND: 'That track is no longer in the queue.',
		PLAYER_UNAVAILABLE: 'The player is not available anymore.',
		NOT_IN_GUILD: 'You are not a member of this server.',
		NOT_IN_VOICE_CHANNEL: 'Join a voice channel first.',
		NOT_IN_SAME_VOICE_CHANNEL: 'You need to be in the same voice channel as the bot.',
		NO_RESULTS: 'No results found for "{query}".',
		NO_NODE_AVAILABLE: 'No music server is available right now. Try again in a few minutes.',
		VOICE_CONNECTION_FAILED: 'Could not join your voice channel.',
		LOGIN_FAILED: 'Could not sign you in with Discord. Please try again.',
		NOT_SIGNED_IN: 'Your session has expired. Sign in again.',
		INVALID_REQUEST: 'That request is not valid.',
		INVALID_TIME: 'Use a time like 1:30, 1:02:30 or 90 (seconds).',
		TRACK_EXPIRED: 'That song is no longer available here. Reload the page or search again.',
		PLAYLIST_NOT_FOUND: 'That playlist does not exist anymore.',
		PLAYLIST_FULL: 'A playlist can hold up to {max} songs.',
		PLAYLIST_LIMIT: 'You can have up to {max} playlists here.',
		FAVORITES_FULL: 'You can have up to {max} favorite songs.',
		EQUALIZER_UNAVAILABLE: 'The music server in use has the equalizer turned off.'
	},
	commands: {
		play: {
			description: 'Play a song or add it to the queue',
			query: { description: 'Song name or link' }
		},
		skip: { description: 'Skip the current song' },
		stop: { description: 'Stop the music and clear the queue' },
		leave: { description: 'Disconnect the bot from the voice channel and clear the queue' },
		queue: { description: 'Show the queue' },
		pause: { description: 'Pause the music' },
		resume: { description: 'Resume the music' },
		previous: { description: 'Play the previous song, or restart the current one' },
		seek: {
			description: 'Jump to a point in the current song',
			position: { description: 'Time, like 1:30 or 90 (seconds)' }
		},
		volume: {
			description: 'Change the volume',
			level: { description: 'Volume from 0 to 100' }
		},
		eq: {
			description: 'Change the equalizer',
			preset: { description: 'Sound to use' }
		},
		loop: {
			description: 'Repeat the current song or the whole queue',
			mode: { description: 'What to repeat' },
			modes: { off: 'Nothing', track: 'Current song', queue: 'Whole queue' }
		},
		shuffle: { description: 'Shuffle the queue' },
		move: {
			description: 'Move a song to another place in the queue',
			from: { description: 'Position of the song, as /queue shows it' },
			to: { description: 'New position' }
		},
		remove: {
			description: 'Remove a song from the queue',
			position: { description: 'Position of the song, as /queue shows it' }
		},
		clear: { description: 'Remove every upcoming song, keeping the current one' }
	},
	/** Shared by the bot (the `/eq` choices, the panel) and the web. */
	equalizer: {
		presets: {
			flat: 'Flat',
			bass: 'Bass boost',
			pop: 'Pop',
			rock: 'Rock',
			electronic: 'Electronic',
			classical: 'Classical',
			vocal: 'Vocals'
		},
		custom: 'Custom',
		bands: {
			bass: 'Bass',
			lowMid: 'Low mids',
			mid: 'Mids',
			highMid: 'High mids',
			treble: 'Treble'
		}
	},
	web: {
		login: {
			button: 'Sign in with Discord'
		},
		logout: 'Sign out',
		guilds: {
			title: 'Your servers',
			empty: 'The bot is not in any of your servers yet.',
			noIcon: 'Server icon placeholder',
			invite: 'Add to a server',
			activity: {
				playing: 'Playing: {title}',
				paused: 'Paused: {title}',
				silent: 'Nothing playing'
			}
		},
		welcome: {
			greeting: {
				neutral: 'Hello, {name}',
				morning: 'Good morning, {name}',
				afternoon: 'Good afternoon, {name}',
				evening: 'Good evening, {name}'
			},
			empty:
				'The bot is not in any of your servers yet. Add it to one to start listening together.',
			invite: 'Add the bot to a server'
		},
		presence: {
			title: 'You are in',
			open: 'Open player'
		},
		avatar: 'Avatar of {name}',
		language: 'Language',
		theme: 'Theme',
		themes: {
			black: 'Black',
			discord: 'Discord',
			light: 'Light',
			lilac: 'Lilac',
			ocean: 'Ocean'
		},
		accountMenu: 'Account, language and theme',
		help: {
			title: 'Discord commands',
			close: 'Close the commands',
			rules: {
				voice:
					'Join a voice channel first. If the bot is already in one, it has to be the same one.',
				remote: 'The web is a remote control: the music plays in Discord.',
				leave: 'The bot leaves when its voice channel empties, and the queue is cleared.'
			},
			groups: {
				playback: 'Playback',
				navigation: 'Moving through songs',
				queue: 'Queue',
				sound: 'Sound'
			},
			aliases: 'Also:',
			copy: 'Copy {command}',
			copied: 'Copied',
			failed: 'Could not copy'
		},
		player: {
			back: 'Back to your servers',
			nowPlaying: 'Now playing',
			bar: 'Player',
			connecting: 'Connecting…',
			live: 'Live',
			requestedBy: 'Added by {name}',
			trackFailed: 'Could not play "{title}", skipping it.',
			play: 'Play',
			pause: 'Pause',
			next: 'Next',
			previous: 'Previous',
			stop: 'Stop',
			leave: 'Disconnect the bot',
			inVoiceChannel: 'In a voice channel',
			shuffle: 'Shuffle',
			loop: { off: 'Repeat: off', track: 'Repeat: track', queue: 'Repeat: queue' },
			seek: 'Track position',
			volume: 'Volume',
			equalizer: 'Equalizer',
			queueToggle: 'Queue',
			autoplay: 'Autoplay: keep playing similar songs when the queue ends',
			autoplayRequester: 'Autoplay',
			closeQueue: 'Close the queue'
		},
		home: {
			recommended: 'Recommended for this server',
			loadingRecommended: 'Finding songs for this server…',
			recent: 'Recently played',
			mostPlayed: 'Most played this month',
			empty: 'Nothing has been played in this server yet. Search for a song to start.'
		},
		search: {
			label: 'What do you want to play?',
			title: 'Results for "{query}"',
			hint: 'Search for songs and artists, or paste a link to a song or playlist.',
			playlist: 'Playlist · {count} songs'
		},
		library: {
			title: 'Your library',
			favorites: 'Liked songs',
			songCount: '{count} songs',
			personal: 'Personal',
			server: 'Server',
			newPlaylist: 'New playlist',
			name: 'Playlist name',
			scope: 'Who can use it',
			personalHint: 'Only you, in any server',
			serverHint: 'Everyone in this server',
			create: 'Create',
			noPlaylists: 'No playlists yet.',
			like: 'Save {title} to liked songs',
			unlike: 'Remove {title} from liked songs',
			addToPlaylist: 'Add {title} to a playlist',
			pickPlaylist: 'Add to playlist',
			rename: 'Rename playlist',
			save: 'Save',
			cancel: 'Cancel',
			delete: 'Delete playlist',
			confirmDelete: 'Delete for good?',
			removeFromPlaylist: 'Remove {title} from this playlist',
			emptyPlaylist: 'This playlist is empty. Add songs from search or from the home page.',
			emptyFavorites: 'Songs you like will appear here.'
		},
		track: {
			playNow: 'Play {title}',
			playNext: 'Play {title} next',
			addToQueue: 'Add {title} to the queue',
			playAll: 'Play all',
			addAll: 'Add all to the queue'
		},
		queue: {
			title: 'Up next',
			playNow: 'Play {title} now',
			empty: 'The queue is empty.',
			clear: 'Clear queue',
			remove: 'Remove {title}',
			reorder: 'Move {title}: drag it, or use the arrow keys'
		}
	},
	bot: {
		skipped: '⏭️ Skipped.',
		stopped: '⏹️ Stopped the music and cleared the queue.',
		left: '👋 Left the voice channel and cleared the queue.',
		paused: '⏸️ Paused.',
		resumed: '▶️ Resumed.',
		wentBack: '⏮️ Went back.',
		seeked: '⏩ Jumped to {position}.',
		volumeSet: '🔊 Volume set to {volume}%.',
		equalizerSet: '🎚️ Equalizer: {preset}.',
		loop: {
			off: '➡️ Repeat is off.',
			track: '🔂 Repeating the current song.',
			queue: '🔁 Repeating the whole queue.'
		},
		shuffled: '🔀 Shuffled the queue.',
		moved: '↕️ Moved **{title}** to position {position}.',
		removed: '🗑️ Removed **{title}** from the queue.',
		cleared: '🧹 Cleared the queue.',
		trackFailed: '⚠️ Could not play **{title}**, skipping it.',
		live: 'LIVE',
		requestedBy: 'Requested by',
		autoplay: '🎲 Autoplay',
		openWeb: 'Open in {app}',
		queued: {
			title: 'Added to the queue',
			position: 'Position',
			wait: 'Plays in'
		},
		playlistQueued: {
			title: 'Playlist added',
			summary: '{count} songs · {duration}'
		},
		panel: {
			playing: 'Now playing',
			paused: 'Paused',
			idle: 'Nothing is playing. Use /play to add a song.',
			ended: 'Playback ended.',
			upNext: 'Up next',
			queueEmpty: 'Nothing queued',
			queueSummary: '{count} songs · {duration}',
			volume: 'Volume {volume}%',
			loop: {
				off: 'No repeat',
				track: 'Repeating the song',
				queue: 'Repeating the queue'
			},
			autoplayOn: 'Autoplay on',
			equalizer: 'EQ {preset}'
		},
		queue: {
			title: 'Queue',
			nowPlaying: 'Now playing',
			upNext: 'Up next',
			empty: 'Nothing else in the queue.',
			idle: 'Nothing is playing.',
			more: '…and {count} more',
			total: '{count} songs · {duration} in total'
		}
	}
} as const;
