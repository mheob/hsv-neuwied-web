import { describe, expect, it } from 'vite-plus/test';

import { renderAstro } from '#/test/render-astro.ts';

import StructuredData from './structured-data.astro';

describe('structured data of a page', () => {
	it('is written as one JSON-LD script', async () => {
		const html = await renderAstro(StructuredData, { nodes: [{ '@type': 'WebSite' }] });

		expect(html).toContain('type="application/ld+json"');
		expect(html).toContain('"@graph":[{"@type":"WebSite"}]');
	});

	it('is left out without entries', async () => {
		await expect(renderAstro(StructuredData, { nodes: [] })).resolves.not.toContain('<script');
	});
});
