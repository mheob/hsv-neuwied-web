import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

/** @see {@link https://astro.build/config} */
export default defineConfig({
	// German pages have no prefix. English will live under `/en/`; there are no English pages yet, so
	// `/en/` answers with a 404 until they exist.
	i18n: {
		defaultLocale: 'de',
		locales: ['de', 'en'],
		routing: { prefixDefaultLocale: false },
	},
	integrations: [react()],
	output: 'static',
	// One URL per page: the sitemap and canonical URLs match.
	trailingSlash: 'never',
	vite: { plugins: [tailwindcss()] },
});
