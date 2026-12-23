import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { checkSitemap } from './check-sitemap.ts';

const site = 'https://hsv-neuwied.de';

let dist = '';

async function write(file: string, content: string): Promise<void> {
	await mkdir(join(dist, file, '..'), { recursive: true });
	await writeFile(join(dist, file), content);
}

const page = (url: string): string => `<link rel="canonical" href="${url}">`;
const sitemap = (...urls: string[]): string =>
	urls.map((url) => `<url><loc>${url}</loc></url>`).join('');

describe('check of the built sitemap', () => {
	beforeEach(async () => {
		dist = await mkdtemp(join(tmpdir(), 'sitemap-'));
		await write('index.html', page(`${site}/`));
		await write('verein/index.html', page(`${site}/verein`));
		await write('404.html', '');
	});

	afterEach(async () => {
		await rm(dist, { force: true, recursive: true });
	});

	it('accepts a sitemap that matches the pages', async () => {
		await write('sitemap-0.xml', sitemap(`${site}/`, `${site}/verein`));

		await expect(checkSitemap(dist, site)).resolves.toStrictEqual([]);
	});

	it('reports missing and unknown pages and a wrong canonical', async () => {
		await write('verein/index.html', page(`${site}/verein/`));
		await write('sitemap-0.xml', sitemap(`${site}/`, `${site}/weg`));

		await expect(checkSitemap(dist, site)).resolves.toStrictEqual([
			`verein/index.html: canonical is ${site}/verein/, expected ${site}/verein`,
			`verein/index.html: ${site}/verein is not in the sitemap`,
			`sitemap: ${site}/weg has no page`,
		]);
	});
});
