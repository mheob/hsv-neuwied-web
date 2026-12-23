import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import type { AstroIntegration } from 'astro';
import { defineConfig } from 'astro/config';

import { siteUrl } from './src/seo/site.ts';
import { checkedSitemap } from './src/seo/sitemap.ts';

/** Serves an overview of the shared components under `/komponenten`, only in `astro dev`. */
const componentOverview: AstroIntegration = {
	hooks: {
		'astro:config:setup': ({ command, injectRoute }) => {
			if (command === 'dev') {
				injectRoute({
					entrypoint: './src/dev/components.astro',
					pattern: '/komponenten',
				});
			}
		},
	},
	name: 'component-overview',
};

/** @see {@link https://astro.build/config} */
export default defineConfig({
	// German pages have no prefix. English will live under `/en/`; there are no English pages yet, so
	// `/en/` answers with a 404 until they exist.
	i18n: {
		defaultLocale: 'de',
		locales: ['de', 'en'],
		routing: { prefixDefaultLocale: false },
	},
	integrations: [react(), componentOverview, ...checkedSitemap(siteUrl)],
	output: 'static',
	site: siteUrl,
	// One URL per page: the sitemap and canonical URLs match.
	trailingSlash: 'never',
	vite: { plugins: [tailwindcss()] },
});
