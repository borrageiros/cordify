<script lang="ts">
	import PresetPicker from './PresetPicker.svelte';
	import Slider from '#lib/components/ui/Slider.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import {
		EFFECT_PERCENT_STEP,
		EFFECT_PRESETS,
		effectPresetOf,
		MAX_EFFECT_PERCENT,
		MIN_EFFECT_PERCENT,
		NORMAL_PERCENT,
		PRESET_EFFECTS,
		type EffectPreset,
		type Effects
	} from '#lib/types/effects.ts';

	interface Props {
		effects: Effects;
		onchange: (effects: Effects) => void;
	}

	let { effects, onchange }: Props = $props();
	const locale = getLocale();
	const current = $derived(effectPresetOf(effects));

	const SLIDERS = ['speed', 'pitch'] as const;

	/** A percentage as a factor, as players show speed: "1.3×". */
	const asFactor = (percent: number): string =>
		locale.t('effects.factor', { value: locale.formatNumber(percent / NORMAL_PERCENT) });
</script>

<!-- The presets, then speed and pitch sliders. Moving a slider makes the effects custom. -->
<PresetPicker
	title={locale.t('web.player.effects')}
	presets={EFFECT_PRESETS}
	{current}
	labelOf={(preset: EffectPreset) => locale.t(`effects.presets.${preset}`)}
	customLabel={locale.t('effects.custom')}
	onselect={(preset: EffectPreset) => {
		onchange(PRESET_EFFECTS[preset]);
	}}
/>
<div class="flex flex-col gap-3 px-3 pt-3 pb-1">
	{#each SLIDERS as setting (setting)}
		<div class="flex items-center gap-3">
			<span class="w-28 shrink-0 text-xs text-text-muted">{locale.t(`effects.${setting}`)}</span>
			<Slider
				value={effects[setting]}
				min={MIN_EFFECT_PERCENT}
				max={MAX_EFFECT_PERCENT}
				step={EFFECT_PERCENT_STEP}
				label={locale.t(`effects.${setting}`)}
				valueText={asFactor(effects[setting])}
				tooltip={asFactor}
				onchange={(percent: number) => {
					onchange({ ...effects, [setting]: percent });
				}}
			/>
		</div>
	{/each}
</div>
