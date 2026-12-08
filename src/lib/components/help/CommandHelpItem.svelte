<script lang="ts">
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import {
		COMMAND_ALIASES,
		COMMAND_OPTIONS,
		commandUsage,
		type CommandName
	} from '#lib/types/commands.ts';

	interface Props {
		command: CommandName;
	}

	let { command }: Props = $props();
	const locale = getLocale();

	/** How long the button shows that the copy worked, or failed. */
	const COPY_FEEDBACK_MS = 2000;
	const COPY_ICONS = { idle: 'copy', copied: 'check', failed: 'close' } as const;

	let copyStatus: keyof typeof COPY_ICONS = $state('idle');
	const copyLabel = $derived(
		copyStatus === 'idle'
			? locale.t('web.help.copy', { command: `/${command}` })
			: locale.t(`web.help.${copyStatus}`)
	);

	// Copies the bare command, not the placeholders: Discord asks for the options once it is typed.
	async function copy(): Promise<void> {
		try {
			await navigator.clipboard.writeText(`/${command}`);
			copyStatus = 'copied';
		} catch {
			// The browser refused (permission, insecure origin): the button says so instead.
			copyStatus = 'failed';
		}
		setTimeout(() => {
			copyStatus = 'idle';
		}, COPY_FEEDBACK_MS);
	}
</script>

<!-- One command: how to type it, what it does, its options and its aliases. -->
<li class="flex flex-col gap-2 rounded-card bg-surface p-4">
	<div class="flex items-center justify-between gap-3">
		<code class="font-mono text-sm font-semibold">{commandUsage(command)}</code>
		<IconButton
			icon={COPY_ICONS[copyStatus]}
			label={copyLabel}
			size="sm"
			onclick={() => {
				void copy();
			}}
		/>
	</div>
	<p class="text-sm text-text-muted">{locale.t(`commands.${command}.description`)}</p>
	{#if COMMAND_OPTIONS[command].length > 0}
		<dl class="flex flex-col gap-1 text-sm">
			{#each COMMAND_OPTIONS[command] as option (option.name)}
				<div class="flex flex-wrap gap-x-2">
					<dt class="font-mono">{option.name}</dt>
					<dd class="text-text-muted">
						{locale.t(option.description)}
						{#if option.kind === 'choice'}
							<span class="flex flex-wrap gap-1.5 pt-1">
								{#each option.choices as choice (choice.value)}
									<span class="rounded-pill bg-surface-hover px-2 py-0.5 text-xs">
										{locale.t(choice.name)}
									</span>
								{/each}
							</span>
						{/if}
					</dd>
				</div>
			{/each}
		</dl>
	{/if}
	{#if COMMAND_ALIASES[command].length > 0}
		<p class="flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
			{locale.t('web.help.aliases')}
			{#each COMMAND_ALIASES[command] as alias (alias)}
				<code class="rounded-pill bg-surface-hover px-2 py-0.5 font-mono text-text">/{alias}</code>
			{/each}
		</p>
	{/if}
	<!-- The button's label changes silently: this tells screen readers how the copy went. -->
	<span role="status" class="sr-only">
		{copyStatus === 'idle' ? '' : copyLabel}
	</span>
</li>
