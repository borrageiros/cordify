import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import packageJson from './package.json' with { type: 'json' };

export default defineConfig(({ mode }) => {
	// The config runs before the app, and `.env` is not in `process.env` here: read it directly.
	// The empty prefix loads every variable, not only `VITE_` ones.
	const activityDevHost = loadEnv(mode, process.cwd(), '').ACTIVITY_DEV_HOST ?? '';
	return {
		plugins: [
			tailwindcss(),
			sveltekit({
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},

				adapter: adapter()
			})
		],
		define: {
			// Not SvelteKit's `version.name`: that one must change with every deployment to detect it.
			__APP_VERSION__: JSON.stringify(packageJson.version)
		},
		server: {
			// Activity development: Discord's proxy reaches the dev server through a tunnel, whose
			// host Vite must accept.
			allowedHosts: activityDevHost === '' ? [] : [activityDevHost]
		},
		test: {
			include: ['src/**/*.test.ts'],
			environment: 'node',
			passWithNoTests: true
		}
	};
});
