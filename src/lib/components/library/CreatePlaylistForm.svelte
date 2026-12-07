<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import {
		MAX_PLAYLIST_NAME_LENGTH,
		PLAYLIST_SCOPES,
		type PlaylistScope
	} from '#lib/types/library.ts';

	interface Props {
		/** Resolves to whether it was created, so the form can be cleared. */
		oncreate: (name: string, scope: PlaylistScope) => Promise<boolean>;
	}

	let { oncreate }: Props = $props();
	const locale = getLocale();
	let name = $state('');
	let scope: PlaylistScope = $state('user');
	let pending = $state(false);

	const SCOPE_TEXT = {
		user: { label: 'web.library.personal', hint: 'web.library.personalHint' },
		guild: { label: 'web.library.server', hint: 'web.library.serverHint' }
	} as const;

	async function submit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		const trimmed = name.trim();
		if (trimmed === '' || pending) return;
		pending = true;
		const created = await oncreate(trimmed, scope);
		pending = false;
		if (created) name = '';
	}
</script>

<form class="flex flex-col gap-3" onsubmit={submit}>
	<input
		type="text"
		bind:value={name}
		required
		maxlength={MAX_PLAYLIST_NAME_LENGTH}
		placeholder={locale.t('web.library.name')}
		aria-label={locale.t('web.library.name')}
		class="rounded-card bg-surface-hover px-3 py-2 text-sm outline-none placeholder:text-text-muted focus-visible:outline-2 focus-visible:outline-accent"
	/>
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
	<Button type="submit">{locale.t('web.library.create')}</Button>
</form>
