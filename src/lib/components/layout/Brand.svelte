<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import { APP_NAME } from '#lib/brand.ts';
</script>

<a
	href={resolve('/')}
	class="flex items-center gap-2 rounded-pill text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-accent"
>
	<!-- Decorative: the name next to it already labels the link. -->
	<img src={asset('logo.svg')} alt="" class="size-8" />
	{APP_NAME}
</a>
