<script lang="ts">
	import PresetPicker from './PresetPicker.svelte';
	import Slider from '#lib/components/ui/Slider.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import {
		EQUALIZER_BANDS,
		EQUALIZER_PRESETS,
		MAX_EQUALIZER_LEVEL,
		presetOf,
		PRESET_LEVELS,
		type Equalizer,
		type EqualizerPreset
	} from '#lib/types/equalizer.ts';

	interface Props {
		equalizer: Equalizer;
		onchange: (equalizer: Equalizer) => void;
	}

	let { equalizer, onchange }: Props = $props();
	const locale = getLocale();
	const current = $derived(presetOf(equalizer));

	/** A band's level as shown: signed, so "+2" and "-2" read as boost and cut. */
	const asLevel = (level: number): string => (level > 0 ? `+${String(level)}` : String(level));
</script>

<!-- The presets, then one slider per band. Moving a slider makes the equalizer custom. -->
<PresetPicker
	title={locale.t('web.player.equalizer')}
	presets={EQUALIZER_PRESETS}
	{current}
	labelOf={(preset: EqualizerPreset) => locale.t(`equalizer.presets.${preset}`)}
	customLabel={locale.t('equalizer.custom')}
	onselect={(preset: EqualizerPreset) => {
		onchange(PRESET_LEVELS[preset]);
	}}
/>
<div class="flex flex-col gap-3 px-3 pt-3 pb-2">
	{#each EQUALIZER_BANDS as band (band)}
		<div class="flex items-center gap-3">
			<span class="w-28 shrink-0 text-xs text-text-muted">
				{locale.t(`equalizer.bands.${band}`)}
			</span>
			<Slider
				value={equalizer[band]}
				min={-MAX_EQUALIZER_LEVEL}
				max={MAX_EQUALIZER_LEVEL}
				label={locale.t(`equalizer.bands.${band}`)}
				valueText={asLevel(equalizer[band])}
				tooltip={asLevel}
				onchange={(level: number) => {
					onchange({ ...equalizer, [band]: level });
				}}
			/>
		</div>
	{/each}
</div>
