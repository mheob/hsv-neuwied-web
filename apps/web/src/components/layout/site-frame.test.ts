import { describe, expect, it } from 'vite-plus/test';

import { renderAstro } from '#/test/render-astro.ts';

import SiteFooter from './site-footer.astro';
import SiteHeader from './site-header.astro';

const header = {
	action: { href: '/probe', label: 'Probetraining' },
	homeHref: '/',
	labels: { language: 'Sprache', mainNavigation: 'Hauptmenü', menu: 'Menü' },
	languages: [
		{ code: 'DE', name: 'Deutsch' },
		{ code: 'EN', href: '/en', name: 'English' },
	],
	navigation: [
		{ href: '/angebote', isCurrent: true, label: 'Angebote' },
		{ href: '/kontakt', label: 'Kontakt' },
	],
	wordMark: { name: 'Neuwied', prefix: 'Heimatsportverein' },
};

describe('header', () => {
	it('opens the menu with the named button', async () => {
		const html = await renderAstro(SiteHeader, header);

		expect(html).toMatch(/<button aria-label="Menü"[^>]* popovertarget="site-menu"/u);
		expect(html).toMatch(/id="site-menu" popover="auto"/u);
	});

	it('marks the current page in both navigations', async () => {
		const html = await renderAstro(SiteHeader, header);

		expect(html.match(/aria-current="page"[^>]*href="\/angebote"/gu)).toHaveLength(2);
		expect(html).not.toMatch(/aria-current="page"[^>]*href="\/kontakt"/u);
	});

	it('leaves out the list with a single language', async () => {
		const html = await renderAstro(SiteHeader, {
			...header,
			languages: [{ code: 'DE', name: 'Deutsch' }],
		});

		expect(html).not.toContain('Sprache');
	});

	it('links only to the other language', async () => {
		const html = await renderAstro(SiteHeader, header);

		expect(html).toMatch(/href="\/en" hreflang="en" lang="en"/u);
		expect(html).not.toContain('lang="de"');
	});

	it('shows a theme switch of its own in the bar and in the menu', async () => {
		const html = await renderAstro(SiteHeader, header);

		expect(html.match(/name="theme-bar"/gu)).toHaveLength(3);
		expect(html.match(/name="theme-menu"/gu)).toHaveLength(3);
	});
});

describe('footer', () => {
	it('leaves out a group without links', async () => {
		const html = await renderAstro(SiteFooter, {
			claim: 'In und für Neuwied.',
			columns: [
				{ links: [], title: 'Folg uns' },
				{
					links: [
						{ href: '/impressum', label: 'Impressum' },
						{ href: 'https://example.org', isExternal: true, label: 'Extern' },
					],
					title: 'Mehr',
				},
			],
			copyright: '© Verein',
			logoAlt: 'Wappen',
		});

		expect(html).toMatch(
			new RegExp(`© <span data-current-year[^>]*>${new Date().getFullYear()}</span> Verein`, 'u'),
		);
		expect(html).not.toContain('Folg uns');
		expect(html).toContain('Impressum');
		expect(html).toContain('Extern<span aria-hidden="true"> ↗</span>');
	});
});
