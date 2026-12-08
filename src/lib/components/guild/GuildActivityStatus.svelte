<script lang="ts">
	import PlayingBars from '#lib/components/ui/PlayingBars.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import type { GuildActivity } from '#lib/types/home.ts';

	interface Props {
		activity: GuildActivity;
	}

	let { activity }: Props = $props();
	const locale = getLocale();
</script>

<!-- One line with what a server is playing: green and moving while it plays. -->
<span
	class={[
		'flex min-w-0 items-center gap-1.5 text-sm',
		activity.kind === 'playing' ? 'text-accent' : 'text-text-muted'
	]}
>
	{#if activity.kind === 'silent'}
		<span class="truncate">{locale.t('web.guilds.activity.silent')}</span>
	{:else}
		<PlayingBars isPlaying={activity.kind === 'playing'} />
		<span class="truncate">
			{locale.t(`web.guilds.activity.${activity.kind}`, { title: activity.title })}
		</span>
	{/if}
</span>
