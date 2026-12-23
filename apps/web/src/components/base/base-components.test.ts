import { describe, expect, it } from 'vite-plus/test';

import { getAttribute } from '#/test/get-attribute.ts';
import { renderAstro } from '#/test/render-astro.ts';
import { block } from '#/test/rich-text.ts';

import Breadcrumbs from './breadcrumbs.astro';
import ButtonLink from './button-link.astro';
import DownloadList from './download-list.astro';
import Facts from './facts.astro';
import FaqItem from './faq-item.astro';
import QuestionList from './question-list.astro';
import TextLink from './text-link.astro';

describe('links', () => {
	it('renders a link that looks like a button', async () => {
		const html = await renderAstro(
			ButtonLink,
			{ class: 'mt-4', href: '/kontakt', variant: 'outline' },
			{ default: 'Los' },
		);

		expect(getAttribute(html, 'a', 'href')).toBe('/kontakt');
		expect(getAttribute(html, 'a', 'class')).toMatch(/^button-label .* mt-4$/u);
		expect(html).toContain('>Los</a>');
	});

	it('hides the arrow of an external link from screen readers', async () => {
		const props = { href: 'https://example.org' };

		await expect(
			renderAstro(TextLink, { ...props, isExternal: true }, { default: 'Mehr' }),
		).resolves.toContain('>Mehr<span aria-hidden="true"> ↗</span></a>');
		await expect(renderAstro(TextLink, props, { default: 'Mehr' })).resolves.toContain('>Mehr</a>');
	});
});

describe('texts', () => {
	it('lists facts with several entries, notes and a link', async () => {
		const html = await renderAstro(Facts, {
			items: [
				{
					entries: [{ notes: ['Halle', 'nur im Winter'], value: 'Dienstag' }, { value: 'Freitag' }],
					label: 'Training',
				},
				{ entries: [{ link: { href: '/plan', label: 'Spielplan' } }], label: 'Spiele' },
			],
		});

		expect(html.match(/<dt/gu)).toHaveLength(2);
		expect(html).toMatch(/Dienstag<.*Halle<.*nur im Winter<.*Freitag</u);
		expect(getAttribute(html, 'a', 'href')).toBe('/plan');
	});

	it('opens an answer with native elements', async () => {
		const html = await renderAstro(FaqItem, { question: 'Darf ich?' }, { default: 'Ja.' });

		expect(html).toMatch(/^<details[^>]*><summary[^>]*>Darf ich\?.*Ja\.<\/div><\/details>$/u);
	});

	it('links the pages above and marks the current one', async () => {
		const html = await renderAstro(Breadcrumbs, {
			items: [{ href: '/angebote', label: 'Angebote' }, { label: 'E-Jugend' }],
			label: 'Brotkrumen',
		});

		expect(getAttribute(html, 'nav', 'aria-label')).toBe('Brotkrumen');
		expect(getAttribute(html, 'a', 'href')).toBe('/angebote');
		expect(html).toContain('<span aria-current="page">E-Jugend</span>');
	});
});

describe('lists', () => {
	it('opens every question', async () => {
		const html = await renderAstro(QuestionList, {
			locale: 'de',
			questions: [
				{
					_key: 'q',
					answer: { de: [block('Jeden Dienstag.')], en: null },
					question: { _type: 'localeString', de: 'Wann?' },
				},
			],
		});

		expect(html).toMatch(/<summary[^>]*>Wann\?.*Jeden Dienstag\.<\/p>/u);
	});

	it('shows only downloads that have a file', async () => {
		const html = await renderAstro(DownloadList, {
			downloads: [
				{ description: null, id: 'a', title: { de: 'Satzung' }, url: '/satzung.pdf' },
				{ description: null, id: 'b', title: { de: 'Leer' }, url: null },
			],
			locale: 'de',
		});

		expect(html).toMatch(/href="\/satzung\.pdf"[^>]*>Satzung<\/a>/u);
		expect(html).not.toContain('Leer');
		await expect(renderAstro(DownloadList, { downloads: [], locale: 'de' })).resolves.toBe('');
	});
});
