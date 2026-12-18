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
		EQUALIZER_UNAVAILABLE: 'The music server in use has the equalizer turned off.',
		EFFECTS_UNAVAILABLE: 'The music server in use has that effect turned off.',
		NOT_A_PLAYLIST: 'That link is not a playlist. Paste the link of a YouTube or Spotify playlist.',
		LYRICS_UNAVAILABLE: 'Could not get the lyrics right now. Try again in a moment.'
	},
	commands: {
		launch: { description: 'Open the player in Discord' },
		play: {
			description: 'Play a song or add it to the queue',
			query: { description: 'Song name or link' }
		},
		radio: {
			description: 'Queue the radio of a song or an artist',
			kind: { description: 'Radio of the song or of its artist' },
			query: { description: 'Song or artist; leave empty for what is playing' }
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
		effect: {
			description: 'Apply a sound effect: nightcore or vaporwave',
			preset: { description: 'Effect to use' }
		},
		sleep: {
			description: 'Make the bot leave the voice channel after a while',
			when: { description: 'When to leave' }
		},
		loop: {
			description: 'Repeat the current song or the whole queue',
			mode: { description: 'What to repeat' },
			modes: { off: 'Nothing', track: 'Current song', queue: 'Whole queue' }
		},
		lyrics: { description: 'Show the lyrics of the current song (only to you)' },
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
	/** Shared by the bot (the `/effect` choices, the panel) and the web. */
	effects: {
		presets: {
			normal: 'Normal',
			nightcore: 'Nightcore',
			vaporwave: 'Vaporwave'
		},
		custom: 'Custom',
		speed: 'Speed',
		pitch: 'Pitch',
		factor: '{value}×'
	},
	/** Shared by the bot (the `/sleep` choices) and the web. */
	radio: {
		name: '{name} Radio',
		kinds: { track: 'Song', artist: 'Artist' }
	},
	sleep: {
		choices: {
			min15: '15 minutes',
			min30: '30 minutes',
			min45: '45 minutes',
			min60: '1 hour',
			min90: '1 hour 30 minutes',
			endOfTrack: 'End of this song',
			off: 'Off'
		}
	},
	web: {
		activity: {
			starting: 'Opening {app}…',
			failed: 'Could not open {app} in Discord.',
			retry: 'Try again'
		},
		notices: {
			added: {
				now: '{name} put on {title}',
				next: '{name} queued {title} to play next',
				last: '{name} added {title} to the queue'
			},
			addedMany: '{name} added {count} songs to the queue',
			selfAdded: {
				now: 'Now playing: {title}',
				next: 'Up next: {title}',
				last: 'Added to the queue: {title}'
			},
			selfAddedMany: '{count} songs added to the queue'
		},
		radio: {
			menu: 'Radio',
			track: 'Go to song radio',
			artist: 'Go to {name} radio',
			title: 'Radio',
			kinds: { track: 'Song radio', artist: 'Artist radio' },
			loading: 'Tuning in…',
			empty: 'No similar songs were found right now. Try again in a moment.',
			saveToMine: 'Save to your playlists',
			saveToServer: 'Save to the server playlists'
		},
		lyrics: {
			title: 'Lyrics',
			loading: 'Looking for the lyrics…',
			notFound: 'There are no lyrics for this song.',
			instrumental: 'This song is instrumental.',
			nothingPlaying: 'Nothing is playing. The lyrics of the next song will show here.',
			notSynced: 'These lyrics are not synced to the song.',
			source: 'Lyrics from LRCLIB'
		},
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
			ocean: 'Ocean',
			amber: 'Amber',
			rose: 'Rose',
			sepia: 'Paper'
		},
		accountMenu: 'Account, language and theme',
		version: 'Cordify {version}',
		admin: {
			title: 'Admin panel',
			generatedAt: 'Data from {time}',
			refresh: 'Refresh',
			overview: {
				guilds: 'Servers',
				members: 'Members',
				playingGuilds: 'Playing now',
				listeners: 'Listening now',
				plays: 'Plays',
				users: 'People who played',
				activeGuilds: 'Servers with plays',
				nodes: 'Lavalink nodes',
				sessions: 'Web sessions',
				uptime: 'Uptime',
				memory: 'Memory',
				favorites: 'Liked songs',
				playlists: 'Playlists'
			},
			uptime: '{days} d {hours} h {minutes} min',
			megabytes: '{value} MB',
			players: 'Playing now',
			noPlayers: 'The bot is not in any voice channel right now.',
			guilds: 'All servers',
			topGuilds: 'Most active servers',
			topUsers: 'Most active people',
			topTracks: 'Most played songs',
			nodes: 'Connected nodes',
			noNodes: 'No Lavalink node is connected.',
			columns: {
				channel: 'Channel',
				listeners: 'Listeners',
				queue: 'In queue',
				members: 'Members',
				joined: 'Bot joined',
				node: 'Node',
				players: 'Players',
				cpu: 'CPU',
				uptime: 'Uptime'
			},
			paused: 'Paused',
			idle: 'Nothing loaded',
			percent: '{value}%'
		},
		stats: {
			periods: { week: 'Last 7 days', month: 'Last 30 days', year: 'Last year' },
			period: 'Period',
			activity: 'Plays per {unit}',
			units: { day: 'day', month: 'month' },
			activityTable: 'Show as a table',
			noData: 'Nothing played in this period.',
			leftGuild: 'Server the bot left',
			listened: '{hours} h {minutes} min',
			approximate: 'Approximate: a skipped song counts whole.',
			tiles: {
				plays: 'Plays',
				listeners: 'People who played',
				listened: 'Listening time',
				guilds: 'Servers'
			},
			topPeople: 'Who plays the most',
			topTracks: 'Most played songs',
			topArtists: 'Most played artists',
			topGuilds: 'Where you play the most',
			columns: {
				rank: '#',
				user: 'User',
				id: 'Id',
				server: 'Server',
				track: 'Song',
				artist: 'Artist',
				plays: 'Plays',
				date: 'Date'
			},
			guild: { title: 'Server stats', heading: 'Stats for {name}' },
			mine: { title: 'Your stats', privacy: 'Only you can see this page.' }
		},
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
			leave: 'Disconnect the bot',
			inVoiceChannel: 'In a voice channel',
			shuffle: 'Shuffle',
			loop: { off: 'Repeat: off', track: 'Repeat: track', queue: 'Repeat: queue' },
			seek: 'Track position',
			volume: 'Volume',
			equalizer: 'Equalizer',
			effects: 'Effects',
			lyrics: 'Lyrics',
			sleep: 'Sleep timer',
			sleepIn: 'The bot leaves in {time}',
			sleepAtEnd: 'The bot leaves when this song ends',
			queueToggle: 'Queue',
			autoplayRequester: 'Autoplay',
			settings: {
				title: 'Sound and playback',
				back: 'Back',
				autoplay: 'Autoplay',
				sleep: 'Sleep timer',
				sleepAtEnd: 'When the song ends',
				stop: 'Stop and clear the queue'
			}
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
			playlist: 'Playlist · {count} songs',
			back: "Back to the server's home"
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
			pickPlaylist: 'Add to playlist',
			rename: 'Rename playlist',
			save: 'Save',
			cancel: 'Cancel',
			delete: 'Delete playlist',
			confirmDelete: 'Delete for good?',
			source: 'How to start the playlist',
			sources: { empty: 'Empty', link: 'From a link' },
			link: 'Playlist link',
			linkPlaceholder: 'https://www.youtube.com/playlist?list=…',
			linkHint: 'A YouTube or Spotify playlist. Up to 500 songs are imported.',
			creating: 'Creating…',
			copyToMine: 'Save a copy to my playlists',
			copyToServer: 'Share a copy with this server',
			emptyPlaylist: 'This playlist is empty. Add songs from search or from the home page.',
			emptyFavorites: 'Songs you like will appear here.'
		},
		track: {
			options: {
				label: 'Options for {title}',
				forcePlay: 'Force play',
				playNext: 'Play next',
				addToQueue: 'Add to queue',
				addToPlaylist: 'Add to playlist',
				like: 'Save to liked songs',
				unlike: 'Remove from liked songs',
				removeFromPlaylist: 'Remove from this playlist'
			},
			playNow: 'Play {title}',
			addToQueue: 'Add {title} to the queue',
			playAll: 'Play all',
			addAll: 'Add all to the queue'
		},
		queue: {
			page: 'Queue',
			idle: 'Nothing is playing. Search for a song to start.',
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
		effectSet: '✨ Effect: {preset}.',
		lyricsTruncated: 'The rest of the lyrics is on the web: open the title.',
		sleepSet: {
			duration: "😴 I'll leave the voice channel in {minutes} minutes.",
			endOfTrack: "😴 I'll leave the voice channel when this song ends.",
			off: '⏰ Sleep timer turned off.'
		},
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
		openActivity: 'Open in Discord',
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
			sleepOn: 'Sleep timer on',
			equalizer: 'EQ {preset}',
			effect: 'FX {preset}'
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
