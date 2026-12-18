<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import Slider from '#lib/components/ui/Slider.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { MAX_VOLUME } from '#lib/types/player.ts';

	interface Props {
		volume: number;
		onchange: (volume: number) => void;
	}

	let { volume, onchange }: Props = $props();
	const locale = getLocale();

	const asPercent = (level: number): string => `${String(level)}%`;
</script>

<div class="flex w-full items-center gap-2 text-text-muted">
	<Icon name="volume" size="sm" />
	<Slider
		value={volume}
		max={MAX_VOLUME}
		label={locale.t('web.player.volume')}
		valueText={asPercent(volume)}
		tooltip={asPercent}
		{onchange}
	/>
</div>
