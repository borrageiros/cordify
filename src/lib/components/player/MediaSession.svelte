<script lang="ts">
	import type { PlayerAction } from '#lib/types/player-actions.ts';
	import { playbackRate } from '#lib/types/effects.ts';
	import type { PlayerSnapshot } from '#lib/types/player.ts';
	import { mediaMetadataOf, positionStateOf, seekPositionMs } from '#lib/utils/media-session.ts';
	import { silentWav } from '#lib/utils/silent-wav.ts';

	interface Props {
		/** `null` while the bot is not in a channel: the controls are then gone. */
		snapshot: PlayerSnapshot | null;
		onaction: (action: PlayerAction) => void;
	}

	let { snapshot, onaction }: Props = $props();

	const WAV_TYPE = 'audio/wav';
	/** Retries the silent audio when the browser refused to start it before any interaction. */
	const GESTURES = ['pointerdown', 'keydown'] as const;

	const track = $derived(snapshot?.current?.track ?? null);
	const playing = $derived(snapshot?.status === 'playing');

	/** A handler that sends `action` to the bot. */
	const send = (action: PlayerAction) => (): void => {
		onaction(action);
	};

	let audio: HTMLAudioElement | undefined = $state();

	// The controls act on the bot, never on the page: the silent audio only keeps them shown.
	$effect(() => {
		const session = navigator.mediaSession;
		const url = URL.createObjectURL(new Blob([silentWav()], { type: WAV_TYPE }));
		const element = new Audio(url);
		element.loop = true;
		audio = element;

		const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
			['play', send({ type: 'resume' })],
			['pause', send({ type: 'pause' })],
			['nexttrack', send({ type: 'skip' })],
			['previoustrack', send({ type: 'previous' })],
			['stop', send({ type: 'stop' })],
			[
				'seekto',
				({ seekTime }) => {
					if (seekTime !== undefined) {
						onaction({ type: 'seek', positionMs: seekPositionMs(seekTime) });
					}
				}
			]
		];
		for (const [action, handler] of handlers) session.setActionHandler(action, handler);

		return () => {
			for (const [action] of handlers) session.setActionHandler(action, null);
			session.metadata = null;
			session.playbackState = 'none';
			element.pause();
			URL.revokeObjectURL(url);
			audio = undefined;
		};
	});

	$effect(() => {
		navigator.mediaSession.metadata =
			track === null ? null : new MediaMetadata(mediaMetadataOf(track));
	});

	$effect(() => {
		const session = navigator.mediaSession;
		session.playbackState = track === null ? 'none' : playing ? 'playing' : 'paused';
		if (track === null || snapshot === null) return;
		const position = positionStateOf(track, snapshot.positionMs, playbackRate(snapshot.effects));
		session.setPositionState(position ?? undefined);
	});

	// Paused with the bot, so the system shows the right state; the controls stay while paused.
	$effect(() => {
		const element = audio;
		if (element === undefined) return;
		if (!playing) {
			element.pause();
			return;
		}
		let active = true;
		const start = (): void => {
			element.play().then(stopRetrying, retryOnGesture);
		};
		const stopRetrying = (): void => {
			for (const gesture of GESTURES) window.removeEventListener(gesture, start);
		};
		// Browsers refuse to play before the user has interacted with the page: wait for it.
		// `play()` also fails when a pause interrupts it; by then this effect is gone, so it stops.
		const retryOnGesture = (): void => {
			if (!active) return;
			for (const gesture of GESTURES) window.addEventListener(gesture, start, { once: true });
		};
		start();
		return () => {
			active = false;
			stopRetrying();
		};
	});
</script>

<!-- Shows the bot's track on the lock screen and in the system's media controls, and takes the
     media keys and headphone buttons. Renders nothing. -->
