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
		EQUALIZER_UNAVAILABLE: 'El servidor de música en uso tiene el ecualizador desactivado.'
	},
	commands: {
		play: {
			description: 'Reproduce una canción o añádela a la cola',
			query: { description: 'Nombre o enlace de la canción' }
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
		loop: {
			description: 'Repite la canción actual o toda la cola',
			mode: { description: 'Qué repetir' },
			modes: { off: 'Nada', track: 'Canción actual', queue: 'Toda la cola' }
		},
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
	web: {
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
			ocean: 'Océano'
		},
		accountMenu: 'Cuenta, idioma y tema',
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
			stop: 'Detener',
			leave: 'Desconectar el bot',
			inVoiceChannel: 'En un canal de voz',
			shuffle: 'Aleatorio',
			loop: { off: 'Repetir: no', track: 'Repetir: canción', queue: 'Repetir: cola' },
			seek: 'Posición de la canción',
			volume: 'Volumen',
			equalizer: 'Ecualizador',
			queueToggle: 'Cola',
			autoplay: 'Reproducción automática: seguir con canciones parecidas al acabar la cola',
			autoplayRequester: 'Reproducción automática',
			closeQueue: 'Cerrar la cola'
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
			playlist: 'Lista · {count} canciones'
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
			addToPlaylist: 'Añadir {title} a una lista',
			pickPlaylist: 'Añadir a una lista',
			rename: 'Renombrar la lista',
			save: 'Guardar',
			cancel: 'Cancelar',
			delete: 'Borrar la lista',
			confirmDelete: '¿Borrarla para siempre?',
			removeFromPlaylist: 'Quitar {title} de esta lista',
			emptyPlaylist: 'Esta lista está vacía. Añade canciones desde la búsqueda o desde el inicio.',
			emptyFavorites: 'Aquí aparecerán las canciones que te gusten.'
		},
		track: {
			playNow: 'Reproducir {title}',
			playNext: 'Reproducir {title} a continuación',
			addToQueue: 'Añadir {title} a la cola',
			playAll: 'Reproducir todo',
			addAll: 'Añadir todo a la cola'
		},
		queue: {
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
			equalizer: 'EQ {preset}'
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
