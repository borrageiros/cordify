<script lang="ts">
	import Slider from '#lib/components/ui/Slider.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { Track } from '#lib/types/player.ts';
	import { formatDuration } from '#lib/utils/format-duration.ts';

	interface Props {
		track: Track;
		positionMs: number;
		onseek: (positionMs: number) => void;
	}

	let { track, positionMs, onseek }: Props = $props();
	const locale = getLocale();
	const position = $derived(formatDuration(positionMs));
</script>

<div class="flex items-center gap-3 text-xs text-text-muted tabular-nums">
	<span class="w-10 text-right">{position}</span>
	<Slider
		value={track.isStream ? 0 : positionMs}
		max={track.isStream ? 0 : track.durationMs}
		step={1000}
		label={locale.t('web.player.seek')}
		valueText={position}
		disabled={track.isStream}
		onchange={onseek}
	/>
	<span class="w-10">
		{track.isStream ? locale.t('web.player.live') : formatDuration(track.durationMs)}
	</span>
</div>
