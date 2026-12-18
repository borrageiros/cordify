<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import Chip from '#lib/components/ui/Chip.svelte';
	import LoadingWave from '#lib/components/ui/LoadingWave.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import {
		MAX_PLAYLIST_NAME_LENGTH,
		MAX_PLAYLIST_URL_LENGTH,
		PLAYLIST_SCOPES,
		type PlaylistScope,
		type PlaylistSource
	} from '#lib/types/library.ts';

	interface Props {
		/** Resolves to whether it was created, so the form can be cleared. */
		oncreate: (source: PlaylistSource, scope: PlaylistScope) => Promise<boolean>;
		/** Offers importing from a playlist link too; off where the playlist starts from a song. */
		allowLink?: boolean;
	}

	let { oncreate, allowLink = false }: Props = $props();
	const locale = getLocale();
	let name = $state('');
	let url = $state('');
	let kind: PlaylistSource['kind'] = $state('empty');
	let scope: PlaylistScope = $state('user');

	const KINDS = ['empty', 'link'] as const;
	let pending = $state(false);

	const FIELD_CLASS =
		'rounded-card bg-surface-hover px-3 py-2 text-sm outline-none placeholder:text-text-muted focus-visible:outline-2 focus-visible:outline-accent';

	const SCOPE_TEXT = {
		user: { label: 'web.library.personal', hint: 'web.library.personalHint' },
		guild: { label: 'web.library.server', hint: 'web.library.serverHint' }
	} as const;

	async function submit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		const source: PlaylistSource =
			kind === 'empty' ? { kind, name: name.trim() } : { kind, url: url.trim() };
		if ((source.kind === 'empty' ? source.name : source.url) === '' || pending) return;
		pending = true;
		const created = await oncreate(source, scope);
		pending = false;
		if (!created) return;
		name = '';
		url = '';
	}
</script>

<form class="flex flex-col gap-3" onsubmit={submit}>
	{#if allowLink}
		<div class="flex gap-1.5" role="group" aria-label={locale.t('web.library.source')}>
			{#each KINDS as option (option)}
				<Chip
					pressed={option === kind}
					onclick={() => {
						kind = option;
					}}
				>
					{locale.t(`web.library.sources.${option}`)}
				</Chip>
			{/each}
		</div>
	{/if}
	{#if kind === 'empty'}
		<input
			type="text"
			bind:value={name}
			required
			maxlength={MAX_PLAYLIST_NAME_LENGTH}
			placeholder={locale.t('web.library.name')}
			aria-label={locale.t('web.library.name')}
			class={FIELD_CLASS}
		/>
	{:else}
		<input
			type="url"
			bind:value={url}
			required
			maxlength={MAX_PLAYLIST_URL_LENGTH}
			placeholder={locale.t('web.library.linkPlaceholder')}
			aria-label={locale.t('web.library.link')}
			class={FIELD_CLASS}
		/>
		<p class="text-xs text-text-muted">{locale.t('web.library.linkHint')}</p>
	{/if}
	<fieldset class="flex flex-col gap-1">
		<legend class="mb-1 text-xs text-text-muted">{locale.t('web.library.scope')}</legend>
		{#each PLAYLIST_SCOPES as option (option)}
			<label class="flex cursor-pointer items-start gap-2 text-sm">
				<input
					type="radio"
					name="scope"
					value={option}
					bind:group={scope}
					class="mt-1 accent-accent"
				/>
				<span>
					{locale.t(SCOPE_TEXT[option].label)}
					<span class="block text-xs text-text-muted">{locale.t(SCOPE_TEXT[option].hint)}</span>
				</span>
			</label>
		{/each}
	</fieldset>
	<Button type="submit">
		{#if pending}
			<LoadingWave />
		{/if}
		{locale.t(pending ? 'web.library.creating' : 'web.library.create')}
	</Button>
</form>
