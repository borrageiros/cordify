<script lang="ts">
	import CommandHelpItem from './CommandHelpItem.svelte';
	import { getHelp } from './help-state.svelte.ts';
	import Drawer from '#lib/components/ui/Drawer.svelte';
	import { getLocale } from '#lib/i18n/locale-state.svelte.ts';
	import { COMMAND_GROUPS } from '#lib/types/commands.ts';

	const locale = getLocale();
	const help = getHelp();

	const RULES = ['voice', 'remote', 'leave'] as const;
</script>

<!-- The Discord commands, grouped, after the few rules that decide whether they work. -->
<Drawer
	open={help.isOpen}
	label={locale.t('web.help.title')}
	closeLabel={locale.t('web.help.close')}
	onclose={help.close}
>
	<div class="flex flex-col gap-8 pb-8">
		<header class="flex flex-col gap-4">
			<h2 class="text-2xl font-bold tracking-tight">{locale.t('web.help.title')}</h2>
			<ul class="flex flex-col gap-2 text-sm text-text-muted">
				{#each RULES as rule (rule)}
					<li class="rounded-card bg-surface px-4 py-3">{locale.t(`web.help.rules.${rule}`)}</li>
				{/each}
			</ul>
		</header>
		{#each COMMAND_GROUPS as { group, commands } (group)}
			<section class="flex flex-col gap-3">
				<h3 class="text-xs font-semibold tracking-widest text-text-muted uppercase">
					{locale.t(`web.help.groups.${group}`)}
				</h3>
				<ul class="flex flex-col gap-2">
					{#each commands as command (command)}
						<CommandHelpItem {command} />
					{/each}
				</ul>
			</section>
		{/each}
	</div>
</Drawer>
