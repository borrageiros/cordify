<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { MAX_PLAYLIST_NAME_LENGTH } from '#lib/types/library.ts';

	interface Props {
		name: string;
		/** Resolves to whether it was renamed, so the form can close. */
		onrename: (name: string) => Promise<boolean>;
		ondelete: () => Promise<void>;
	}

	let { name, onrename, ondelete }: Props = $props();
	const locale = getLocale();
	let editing = $state(false);
	let draft = $state('');
	/** Deleting takes two clicks, so a playlist is not lost to a slip. */
	let confirming = $state(false);

	async function submit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		if (await onrename(draft.trim())) editing = false;
	}
</script>

{#if editing}
	<form class="flex items-center gap-2" onsubmit={submit}>
		<input
			type="text"
			bind:value={draft}
			required
			maxlength={MAX_PLAYLIST_NAME_LENGTH}
			aria-label={locale.t('web.library.name')}
			class="rounded-card bg-surface-hover px-3 py-2 text-sm outline-none focus-visible:outline-2 focus-visible:outline-accent"
		/>
		<Button type="submit">{locale.t('web.library.save')}</Button>
		<Button
			variant="ghost"
			onclick={() => {
				editing = false;
			}}
		>
			{locale.t('web.library.cancel')}
		</Button>
	</form>
{:else}
	<IconButton
		icon="edit"
		label={locale.t('web.library.rename')}
		onclick={() => {
			draft = name;
			editing = true;
		}}
	/>
	{#if confirming}
		<Button onclick={() => void ondelete()}>{locale.t('web.library.confirmDelete')}</Button>
		<Button
			variant="ghost"
			onclick={() => {
				confirming = false;
			}}
		>
			{locale.t('web.library.cancel')}
		</Button>
	{:else}
		<IconButton
			icon="trash"
			label={locale.t('web.library.delete')}
			onclick={() => {
				confirming = true;
			}}
		/>
	{/if}
{/if}
