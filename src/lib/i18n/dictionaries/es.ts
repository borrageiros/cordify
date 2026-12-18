import type { Dictionary } from '../dictionary.ts';

export const es: Dictionary = {
	errors: {
		INTERNAL: 'Algo ha salido mal. Inténtalo de nuevo.',
		NOTHING_PLAYING: 'No se está reproduciendo nada.',
		NO_PREVIOUS_TRACK: 'No hay ninguna canción anterior.',
		NOT_SEEKABLE: 'No se puede avanzar ni retroceder en esta canción.',
		QUEUE_FULL: 'La cola está llena ({max} canciones).',
		QUEUE_ENTRY_NOT_FOUND: 'Esa canción ya no está en la cola.',
		PLAYER_UNAVAILABLE: 'El reproductor ya no está disponible.',
		NOT_IN_GUILD: 'No eres miembro de este servidor.',
		NOT_IN_VOICE_CHANNEL: 'Primero entra en un canal de voz.',
		NOT_IN_SAME_VOICE_CHANNEL: 'Tienes que estar en el mismo canal de voz que el bot.',
		NO_RESULTS: 'No hay resultados para "{query}".',
		NO_NODE_AVAILABLE:
			'No hay ningún servidor de música disponible ahora mismo. Inténtalo en unos minutos.',
		VOICE_CONNECTION_FAILED: 'No he podido entrar en tu canal de voz.',
		LOGIN_FAILED: 'No se ha podido iniciar sesión con Discord. Inténtalo de nuevo.',
		NOT_SIGNED_IN: 'Tu sesión ha caducado. Vuelve a iniciar sesión.',
		INVALID_REQUEST: 'Esa petición no es válida.',
		INVALID_TIME: 'Usa un tiempo como 1:30, 1:02:30 o 90 (segundos).',
		TRACK_EXPIRED: 'Esa canción ya no está disponible aquí. Recarga la página o vuelve a buscar.',
		PLAYLIST_NOT_FOUND: 'Esa lista ya no existe.',
		PLAYLIST_FULL: 'Una lista puede tener hasta {max} canciones.',
		PLAYLIST_LIMIT: 'Puedes tener hasta {max} listas aquí.',
		FAVORITES_FULL: 'Puedes tener hasta {max} canciones favoritas.',
		EQUALIZER_UNAVAILABLE: 'El servidor de música en uso tiene el ecualizador desactivado.',
		EFFECTS_UNAVAILABLE: 'El servidor de música en uso tiene ese efecto desactivado.',
		NOT_A_PLAYLIST:
			'Ese enlace no es una playlist. Pega el enlace de una playlist de YouTube o Spotify.',
		LYRICS_UNAVAILABLE: 'No se ha podido obtener la letra ahora. Prueba de nuevo en un momento.'
	},
	commands: {
		launch: { description: 'Abre el reproductor en Discord' },
		play: {
			description: 'Reproduce una canción o añádela a la cola',
			query: { description: 'Nombre o enlace de la canción' }
		},
		radio: {
			description: 'Añade a la cola la radio de una canción o de un artista',
			kind: { description: 'Radio de la canción o de su artista' },
			query: { description: 'Canción o artista; vacío para lo que suena' }
		},
		skip: { description: 'Salta la canción actual' },
		stop: { description: 'Para la música y vacía la cola' },
		leave: { description: 'Desconecta el bot del canal de voz y vacía la cola' },
		queue: { description: 'Muestra la cola' },
		pause: { description: 'Pausa la música' },
		resume: { description: 'Reanuda la música' },
		previous: { description: 'Pon la canción anterior o vuelve a empezar la actual' },
		seek: {
			description: 'Salta a un punto de la canción actual',
			position: { description: 'Tiempo, como 1:30 o 90 (segundos)' }
		},
		volume: {
			description: 'Cambia el volumen',
			level: { description: 'Volumen de 0 a 100' }
		},
		eq: {
			description: 'Cambia el ecualizador',
			preset: { description: 'Sonido que usar' }
		},
		effect: {
			description: 'Aplica un efecto de sonido: nightcore o vaporwave',
			preset: { description: 'Efecto que usar' }
		},
		sleep: {
			description: 'Haz que el bot salga del canal de voz al cabo de un rato',
			when: { description: 'Cuándo salir' }
		},
		loop: {
			description: 'Repite la canción actual o toda la cola',
			mode: { description: 'Qué repetir' },
			modes: { off: 'Nada', track: 'Canción actual', queue: 'Toda la cola' }
		},
		lyrics: { description: 'Muestra la letra de la canción actual (solo a ti)' },
		shuffle: { description: 'Mezcla la cola' },
		move: {
			description: 'Mueve una canción a otro lugar de la cola',
			from: { description: 'Posición de la canción, como la muestra /queue' },
			to: { description: 'Nueva posición' }
		},
		remove: {
			description: 'Quita una canción de la cola',
			position: { description: 'Posición de la canción, como la muestra /queue' }
		},
		clear: { description: 'Quita todas las canciones pendientes, sin tocar la actual' }
	},
	equalizer: {
		presets: {
			flat: 'Plano',
			bass: 'Más graves',
			pop: 'Pop',
			rock: 'Rock',
			electronic: 'Electrónica',
			classical: 'Clásica',
			vocal: 'Voces'
		},
		custom: 'Personalizado',
		bands: {
			bass: 'Graves',
			lowMid: 'Medios-graves',
			mid: 'Medios',
			highMid: 'Medios-agudos',
			treble: 'Agudos'
		}
	},
	effects: {
		presets: {
			normal: 'Normal',
			nightcore: 'Nightcore',
			vaporwave: 'Vaporwave'
		},
		custom: 'Personalizado',
		speed: 'Velocidad',
		pitch: 'Tono',
		factor: '{value}×'
	},
	radio: {
		name: 'Radio de {name}',
		kinds: { track: 'Canción', artist: 'Artista' }
	},
	sleep: {
		choices: {
			min15: '15 minutos',
			min30: '30 minutos',
			min45: '45 minutos',
			min60: '1 hora',
			min90: '1 hora y 30 minutos',
			endOfTrack: 'Al acabar esta canción',
			off: 'Desactivado'
		}
	},
	web: {
		activity: {
			starting: 'Abriendo {app}…',
			failed: 'No se ha podido abrir {app} en Discord.',
			retry: 'Reintentar'
		},
		notices: {
			added: {
				now: '{name} ha puesto {title}',
				next: '{name} ha puesto {title} a continuación',
				last: '{name} ha añadido {title} a la cola'
			},
			addedMany: '{name} ha añadido {count} canciones a la cola',
			selfAdded: {
				now: 'Sonando: {title}',
				next: 'Siguiente: {title}',
				last: 'Añadida a la cola: {title}'
			},
			selfAddedMany: '{count} canciones añadidas a la cola'
		},
		radio: {
			menu: 'Radio',
			track: 'Ir a la radio de la canción',
			artist: 'Ir a la radio de {name}',
			title: 'Radio',
			kinds: { track: 'Radio de canción', artist: 'Radio de artista' },
			loading: 'Sintonizando…',
			empty: 'Ahora mismo no se han encontrado canciones parecidas. Prueba otra vez en un momento.',
			saveToMine: 'Guardar en tus listas',
			saveToServer: 'Guardar en las listas del servidor'
		},
		lyrics: {
			title: 'Letra',
			loading: 'Buscando la letra…',
			notFound: 'No hay letra para esta canción.',
			instrumental: 'Esta canción es instrumental.',
			nothingPlaying: 'No suena nada. Aquí aparecerá la letra de la próxima canción.',
			notSynced: 'Esta letra no está sincronizada con la canción.',
			source: 'Letra de LRCLIB'
		},
		login: {
			button: 'Iniciar sesión con Discord'
		},
		logout: 'Cerrar sesión',
		guilds: {
			title: 'Tus servidores',
			empty: 'El bot todavía no está en ninguno de tus servidores.',
			noIcon: 'Icono genérico de servidor',
			invite: 'Añadir a un servidor',
			activity: {
				playing: 'Sonando: {title}',
				paused: 'En pausa: {title}',
				silent: 'En silencio'
			}
		},
		welcome: {
			greeting: {
				neutral: 'Hola, {name}',
				morning: 'Buenos días, {name}',
				afternoon: 'Buenas tardes, {name}',
				evening: 'Buenas noches, {name}'
			},
			empty:
				'El bot todavía no está en ninguno de tus servidores. Añádelo a uno para empezar a escuchar música en grupo.',
			invite: 'Añadir el bot a un servidor'
		},
		presence: {
			title: 'Ahora mismo estás en',
			open: 'Abrir reproductor'
		},
		avatar: 'Avatar de {name}',
		language: 'Idioma',
		theme: 'Tema',
		themes: {
			black: 'Negro',
			discord: 'Discord',
			light: 'Claro',
			lilac: 'Lila',
			ocean: 'Océano',
			amber: 'Ámbar',
			rose: 'Rosa',
			sepia: 'Papel'
		},
		accountMenu: 'Cuenta, idioma y tema',
		version: 'Cordify {version}',
		admin: {
			title: 'Panel de administración',
			generatedAt: 'Datos de las {time}',
			refresh: 'Actualizar',
			overview: {
				guilds: 'Servidores',
				members: 'Miembros',
				playingGuilds: 'Sonando ahora',
				listeners: 'Escuchando ahora',
				plays: 'Reproducciones',
				users: 'Personas que han puesto música',
				activeGuilds: 'Servidores con reproducciones',
				nodes: 'Nodos de Lavalink',
				sessions: 'Sesiones web',
				uptime: 'Tiempo activo',
				memory: 'Memoria',
				favorites: 'Canciones en favoritos',
				playlists: 'Listas'
			},
			uptime: '{days} d {hours} h {minutes} min',
			megabytes: '{value} MB',
			players: 'Sonando ahora',
			noPlayers: 'El bot no está en ningún canal de voz ahora mismo.',
			guilds: 'Todos los servidores',
			topGuilds: 'Servidores más activos',
			topUsers: 'Personas más activas',
			topTracks: 'Canciones más escuchadas',
			nodes: 'Nodos conectados',
			noNodes: 'No hay ningún nodo de Lavalink conectado.',
			columns: {
				channel: 'Canal',
				listeners: 'Oyentes',
				queue: 'En cola',
				members: 'Miembros',
				joined: 'Entrada del bot',
				node: 'Nodo',
				players: 'Reproductores',
				cpu: 'CPU',
				uptime: 'Tiempo activo'
			},
			paused: 'En pausa',
			idle: 'Nada cargado',
			percent: '{value} %'
		},
		stats: {
			periods: { week: 'Últimos 7 días', month: 'Últimos 30 días', year: 'Último año' },
			period: 'Periodo',
			activity: 'Reproducciones por {unit}',
			units: { day: 'día', month: 'mes' },
			activityTable: 'Ver como tabla',
			noData: 'No se ha reproducido nada en este periodo.',
			leftGuild: 'Servidor del que salió el bot',
			listened: '{hours} h {minutes} min',
			approximate: 'Aproximado: una canción saltada cuenta entera.',
			tiles: {
				plays: 'Reproducciones',
				listeners: 'Personas que han puesto música',
				listened: 'Tiempo de escucha',
				guilds: 'Servidores'
			},
			topPeople: 'Quién pone más música',
			topTracks: 'Canciones más escuchadas',
			topArtists: 'Artistas más escuchados',
			topGuilds: 'Dónde pones más música',
			columns: {
				rank: '#',
				user: 'Usuario',
				id: 'Id',
				server: 'Servidor',
				track: 'Canción',
				artist: 'Artista',
				plays: 'Reproducciones',
				date: 'Fecha'
			},
			guild: { title: 'Estadísticas del servidor', heading: 'Estadísticas de {name}' },
			mine: { title: 'Tus estadísticas', privacy: 'Solo tú puedes ver esta página.' }
		},
		help: {
			title: 'Comandos de Discord',
			close: 'Cerrar los comandos',
			rules: {
				voice:
					'Primero entra en un canal de voz. Si el bot ya está en uno, tiene que ser el mismo.',
				remote: 'La web es un mando a distancia: la música suena en Discord.',
				leave: 'El bot se va cuando su canal de voz se vacía, y la cola se borra.'
			},
			groups: {
				playback: 'Reproducción',
				navigation: 'Moverse entre canciones',
				queue: 'Cola',
				sound: 'Sonido'
			},
			aliases: 'También:',
			copy: 'Copiar {command}',
			copied: 'Copiado',
			failed: 'No se ha podido copiar'
		},
		player: {
			back: 'Volver a tus servidores',
			nowPlaying: 'Sonando ahora',
			bar: 'Reproductor',
			connecting: 'Conectando…',
			live: 'En directo',
			requestedBy: 'Añadida por {name}',
			trackFailed: 'No se ha podido reproducir "{title}", se ha saltado.',
			play: 'Reproducir',
			pause: 'Pausar',
			next: 'Siguiente',
			previous: 'Anterior',
			leave: 'Desconectar el bot',
			inVoiceChannel: 'En un canal de voz',
			shuffle: 'Aleatorio',
			loop: { off: 'Repetir: no', track: 'Repetir: canción', queue: 'Repetir: cola' },
			seek: 'Posición de la canción',
			volume: 'Volumen',
			equalizer: 'Ecualizador',
			effects: 'Efectos',
			lyrics: 'Letra',
			sleep: 'Temporizador de apagado',
			sleepIn: 'El bot sale en {time}',
			sleepAtEnd: 'El bot sale al acabar esta canción',
			queueToggle: 'Cola',
			autoplayRequester: 'Reproducción automática',
			settings: {
				title: 'Sonido y reproducción',
				back: 'Atrás',
				autoplay: 'Reproducción automática',
				sleep: 'Temporizador',
				sleepAtEnd: 'Al acabar la canción',
				stop: 'Detener y vaciar la cola'
			}
		},
		home: {
			recommended: 'Recomendado para este servidor',
			loadingRecommended: 'Buscando canciones para este servidor…',
			recent: 'Escuchado recientemente',
			mostPlayed: 'Lo más escuchado este mes',
			empty: 'Todavía no se ha escuchado nada en este servidor. Busca una canción para empezar.'
		},
		search: {
			label: '¿Qué quieres reproducir?',
			title: 'Resultados de "{query}"',
			hint: 'Busca canciones y artistas, o pega el enlace de una canción o una lista.',
			playlist: 'Lista · {count} canciones',
			back: 'Volver al inicio del servidor'
		},
		library: {
			title: 'Tu biblioteca',
			favorites: 'Canciones que te gustan',
			songCount: '{count} canciones',
			personal: 'Personal',
			server: 'Servidor',
			newPlaylist: 'Nueva lista',
			name: 'Nombre de la lista',
			scope: 'Quién puede usarla',
			personalHint: 'Solo tú, en cualquier servidor',
			serverHint: 'Todo el mundo en este servidor',
			create: 'Crear',
			noPlaylists: 'Todavía no hay listas.',
			like: 'Guardar {title} en canciones que te gustan',
			unlike: 'Quitar {title} de canciones que te gustan',
			pickPlaylist: 'Añadir a una lista',
			rename: 'Renombrar la lista',
			save: 'Guardar',
			cancel: 'Cancelar',
			delete: 'Borrar la lista',
			confirmDelete: '¿Borrarla para siempre?',
			source: 'Cómo empezar la playlist',
			sources: { empty: 'Vacía', link: 'Desde un enlace' },
			link: 'Enlace de la playlist',
			linkPlaceholder: 'https://www.youtube.com/playlist?list=…',
			linkHint: 'Una playlist de YouTube o Spotify. Se importan hasta 500 canciones.',
			creating: 'Creando…',
			copyToMine: 'Guardar una copia en mis playlists',
			copyToServer: 'Compartir una copia con este servidor',
			emptyPlaylist: 'Esta lista está vacía. Añade canciones desde la búsqueda o desde el inicio.',
			emptyFavorites: 'Aquí aparecerán las canciones que te gusten.'
		},
		track: {
			options: {
				label: 'Opciones de {title}',
				forcePlay: 'Forzar reproducción',
				playNext: 'Reproducir a continuación',
				addToQueue: 'Añadir a la cola',
				addToPlaylist: 'Añadir a una lista',
				like: 'Guardar en canciones que te gustan',
				unlike: 'Quitar de canciones que te gustan',
				removeFromPlaylist: 'Quitar de esta lista'
			},
			playNow: 'Reproducir {title}',
			addToQueue: 'Añadir {title} a la cola',
			playAll: 'Reproducir todo',
			addAll: 'Añadir todo a la cola'
		},
		queue: {
			page: 'Cola',
			idle: 'No suena nada. Busca una canción para empezar.',
			title: 'A continuación',
			playNow: 'Reproducir {title} ahora',
			empty: 'La cola está vacía.',
			clear: 'Vaciar la cola',
			remove: 'Quitar {title}',
			reorder: 'Mover {title}: arrástrala o usa las flechas'
		}
	},
	bot: {
		skipped: '⏭️ Canción saltada.',
		stopped: '⏹️ Música parada y cola vaciada.',
		left: '👋 Bot desconectado del canal de voz y cola vaciada.',
		paused: '⏸️ En pausa.',
		resumed: '▶️ Reanudado.',
		wentBack: '⏮️ Vuelta atrás.',
		seeked: '⏩ Saltado a {position}.',
		volumeSet: '🔊 Volumen al {volume}%.',
		equalizerSet: '🎚️ Ecualizador: {preset}.',
		effectSet: '✨ Efecto: {preset}.',
		lyricsTruncated: 'El resto de la letra está en la web: abre el título.',
		sleepSet: {
			duration: '😴 Saldré del canal de voz en {minutes} minutos.',
			endOfTrack: '😴 Saldré del canal de voz al acabar esta canción.',
			off: '⏰ Temporizador de apagado desactivado.'
		},
		loop: {
			off: '➡️ Repetición desactivada.',
			track: '🔂 Repitiendo la canción actual.',
			queue: '🔁 Repitiendo toda la cola.'
		},
		shuffled: '🔀 Cola mezclada.',
		moved: '↕️ **{title}** movida a la posición {position}.',
		removed: '🗑️ **{title}** quitada de la cola.',
		cleared: '🧹 Cola vaciada.',
		trackFailed: '⚠️ No he podido reproducir **{title}**, la salto.',
		live: 'DIRECTO',
		requestedBy: 'Pedida por',
		autoplay: '🎲 Autoplay',
		openActivity: 'Abrir en Discord',
		openWeb: 'Abrir en {app}',
		queued: {
			title: 'Añadida a la cola',
			position: 'Posición',
			wait: 'Suena en'
		},
		playlistQueued: {
			title: 'Lista añadida',
			summary: '{count} canciones · {duration}'
		},
		panel: {
			playing: 'Sonando ahora',
			paused: 'En pausa',
			idle: 'No suena nada. Usa /play para añadir una canción.',
			ended: 'Reproducción terminada.',
			upNext: 'A continuación',
			queueEmpty: 'Cola vacía',
			queueSummary: '{count} canciones · {duration}',
			volume: 'Volumen {volume}%',
			loop: {
				off: 'Sin repetición',
				track: 'Repitiendo la canción',
				queue: 'Repitiendo la cola'
			},
			autoplayOn: 'Autoplay activado',
			sleepOn: 'Temporizador activo',
			equalizer: 'EQ {preset}',
			effect: 'FX {preset}'
		},
		queue: {
			title: 'Cola',
			nowPlaying: 'Sonando ahora',
			upNext: 'A continuación',
			empty: 'No hay nada más en la cola.',
			idle: 'No se está reproduciendo nada.',
			more: '…y {count} más',
			total: '{count} canciones · {duration} en total'
		}
	}
};
