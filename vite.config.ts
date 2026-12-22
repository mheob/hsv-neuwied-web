import { baseConfig as fmtBaseConfig } from '@mheob/oxfmt-config';
import { baseConfig, reactConfig } from '@mheob/oxlint-config';
import { defineConfig } from 'vite-plus';

export default defineConfig({
	fmt: {
		...fmtBaseConfig,
		ignorePatterns: [
			'**/.astro/**',
			'**/.sanity/**',
			'**/dist/**',
			'**/*.generated.ts',
			'pnpm-lock.yaml',
		],
	},
	lint: {
		extends: [baseConfig, reactConfig],
		ignorePatterns: ['**/.astro/**', '**/.sanity/**', '**/dist/**', '**/*.generated.ts'],
		jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
		options: {
			reportUnusedDisableDirectives: 'warn',
			typeAware: true,
			typeCheck: true,
		},
		overrides: [
			{
				// Config files run in Node and read the environment.
				files: ['*.config.ts', '**/*.config.ts'],
				rules: { 'node/no-process-env': 'off' },
			},
			{
				// Astro generates the types this file points to and only loads them through a reference.
				files: ['**/env.d.ts'],
				rules: { 'typescript/triple-slash-reference': 'off' },
			},
		],
		rules: {
			// Exports stay next to their declaration.
			'import/exports-last': 'off',
			// Stylesheets are imported for their side effects.
			'import/no-unassigned-import': ['error', { allow: ['**/*.css'] }],
			'typescript/prefer-readonly-parameter-types': 'off',
			'vite-plus/prefer-vite-plus-imports': 'error',
		},
	},
	staged: {
		'*': 'vp check --fix',
	},
	test: {
		// `vp test` at the root runs each workspace's own config as a project.
		projects: ['apps/*', 'packages/*'],
	},
});
