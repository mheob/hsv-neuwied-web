import { describe, expect, it } from 'vite-plus/test';

import Breadcrumbs from './breadcrumbs.astro';
import ButtonLink from './button-link.astro';
import Facts from './facts.astro';
import FaqItem from './faq-item.astro';
import Hero from './hero.astro';
import NewsCard from './news-card.astro';
import OfferCard from './offer-card.astro';
import PartnerCard from './partner-card.astro';
import PartnerTile from './partner-tile.astro';
import PersonCard from './person-card.astro';
import { renderAstro } from './render-astro.ts';
import TextLink from './text-link.astro';

const logo = '<img alt="" src="/logo.svg">';

// Reads an attribute of the first element with the given tag; empty if there is none.
function getAttribute(html: string, tag: string, name: string): string {
	return new RegExp(`<${tag}[^>]*? ${name}="([^"]*)"`, 'u').exec(html)?.[1] ?? '';
}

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

describe('cards', () => {
	it('links the title of an offer and keeps the hint silent', async () => {
		const html = await renderAstro(OfferCard, {
			category: 'Fußball',
			description: 'Jahrgänge 2016 und 2017',
			headingLevel: 2,
			href: '/angebote/e-jugend',
			linkLabel: 'Zum Steckbrief',
			title: 'E-Jugend',
		});

		expect(html).toMatch(/<h2[^>]*><a[^>]*href="\/angebote\/e-jugend"[^>]*>E-Jugend<\/a><\/h2>/u);
		expect(html).toMatch(/<p aria-hidden="true"[^>]*>Zum Steckbrief →<\/p>/u);
	});

	it('shows a message without a page of its own as plain text', async () => {
		const html = await renderAstro(NewsCard, {
			category: 'Verein',
			date: '1. Januar 2027',
			dateTime: '2027-01-01',
			teaser: 'Text',
			title: 'Neue Anträge',
		});

		expect(html).not.toContain('<a ');
		expect(html).toContain('Verein · <time');
		expect(getAttribute(html, 'time', 'datetime')).toBe('2027-01-01');
	});

	it.each([
		['Anna Maria Muster', 'AM'],
		['Anna', 'A'],
	])('shows the initials of %s without a photo', async (name, initials) => {
		const html = await renderAstro(PersonCard, { name, role: 'Trainerin' });

		expect(html).toContain(`<span aria-hidden="true">${initials}</span>`);
		expect(html).not.toContain('mailto:');
	});

	it('shows the photo of a person instead of the initials', async () => {
		const props = { name: 'Anna Muster', role: 'Trainerin' };

		await expect(renderAstro(PersonCard, props, { photo: logo })).resolves.not.toContain('>AM<');
		await expect(renderAstro(PersonCard, props, { photo: ' ' })).resolves.toContain('>AM<');
	});

	it('links the mail address of a person', async () => {
		const html = await renderAstro(PersonCard, {
			email: 'a@example.org',
			name: 'Anna',
			role: 'Trainerin',
		});

		expect(getAttribute(html, 'a', 'href')).toBe('mailto:a@example.org');
	});

	it('names a partner with and without a logo', async () => {
		const plain = await renderAstro(PartnerTile, { name: 'Firma' });
		const linked = await renderAstro(PartnerTile, { href: '/', name: 'Firma' }, { logo });

		expect(plain).toMatch(/^<div[^>]*>Firma<\/div>$/u);
		expect(linked).toContain(`${logo}<span class="sr-only">Firma</span></a>`);
	});

	it('links the name of a partner card and gives main partners more room', async () => {
		const card = await renderAstro(PartnerCard, { name: 'Firma' });
		const main = await renderAstro(PartnerCard, {
			description: 'Seit 2014 dabei.',
			href: '/firma',
			isMain: true,
			name: 'Firma',
		});

		expect(card).toContain('h-32');
		expect(card).not.toContain('<p');
		expect(main).toContain('h-48');
		expect(main).toContain('Seit 2014 dabei.</p>');
		expect(getAttribute(main, 'a', 'href')).toBe('/firma');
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

	it('holds the main heading and leaves out an empty button row', async () => {
		const props = { eyebrow: 'Fußball', lead: 'Text', title: 'E-Jugend' };

		await expect(renderAstro(Hero, props)).resolves.toMatch(
			/<h1[^>]*>E-Jugend<\/h1><p[^>]*>Text<\/p><\/div>/u,
		);
		await expect(renderAstro(Hero, props, { default: 'Knopf' })).resolves.toContain('Knopf</div>');
	});
});
