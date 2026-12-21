import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

/** @see {@link https://astro.build/config} */
export default defineConfig({
	integrations: [react()],
	output: 'static',
	// One URL per page: the sitemap and canonical URLs match.
	trailingSlash: 'never',
	vite: { plugins: [tailwindcss()] },
});
