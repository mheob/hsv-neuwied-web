import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import {
	Breadcrumbs,
	ButtonLink,
	Facts,
	FaqItem,
	Hero,
	OfferCard,
	PersonCard,
	TextLink,
} from '../index.ts';

function render(node: ReactNode): string {
	return renderToStaticMarkup(node);
}

// Reads an attribute of the first element with the given tag; empty if there is none.
function getAttribute(html: string, tag: string, name: string): string {
	return new RegExp(`<${tag}[^>]*? ${name}="([^"]*)"`, 'u').exec(html)?.[1] ?? '';
}

describe('buttons', () => {
	it('renders a link for a target', () => {
		const html = render(createElement(ButtonLink, { href: '/kontakt', variant: 'outline' }, 'Los'));

		expect(getAttribute(html, 'a', 'href')).toBe('/kontakt');
	});

	it('hides the arrow of an external link from screen readers', () => {
		const html = render(createElement(TextLink, { href: 'https://example.org', isExternal: true }));

		expect(html).toContain('<span aria-hidden="true"> ↗</span>');
	});
});

describe('cards', () => {
	it('links the title of an offer and keeps the hint silent', () => {
		const html = render(
			createElement(OfferCard, {
				category: 'Fußball',
				description: 'Jahrgänge 2016 und 2017',
				headingLevel: 2,
				href: '/angebote/e-jugend',
				linkLabel: 'Zum Steckbrief',
				title: 'E-Jugend',
			}),
		);

		expect(html).toMatch(/<h2[^>]*><a[^>]*href="\/angebote\/e-jugend"[^>]*>E-Jugend<\/a><\/h2>/u);
		expect(html).toMatch(/<p aria-hidden="true"[^>]*>Zum Steckbrief →<\/p>/u);
	});

	it.each([
		['Anna Maria Muster', 'AM'],
		['Anna', 'A'],
	])('shows the initials of %s without a photo', (name, initials) => {
		const html = render(createElement(PersonCard, { name, role: 'Trainerin' }));

		expect(html).toContain(`<span aria-hidden="true">${initials}</span>`);
		expect(html).not.toContain('mailto:');
	});

	it('links the mail address of a person', () => {
		const html = render(
			createElement(PersonCard, { email: 'a@example.org', name: 'Anna', role: 'Trainerin' }),
		);

		expect(getAttribute(html, 'a', 'href')).toBe('mailto:a@example.org');
	});

	it('lists facts with several entries, notes and a link', () => {
		const html = render(
			createElement(Facts, {
				items: [
					{
						entries: [
							{ notes: ['Halle', 'nur im Winter'], value: 'Dienstag' },
							{ value: 'Freitag' },
						],
						label: 'Training',
					},
					{ entries: [{ link: { href: '/plan', label: 'Spielplan' } }], label: 'Spiele' },
				],
			}),
		);

		expect(html.match(/<dt/gu)).toHaveLength(2);
		expect(html).toMatch(/Dienstag<.*Halle<.*nur im Winter<.*Freitag</u);
		expect(getAttribute(html, 'a', 'href')).toBe('/plan');
	});

	it('opens an answer with native elements', () => {
		const html = render(createElement(FaqItem, { children: 'Ja.', question: 'Darf ich?' }));

		expect(html).toMatch(/^<details[^>]*><summary[^>]*>Darf ich\?/u);
	});
});

describe(Breadcrumbs, () => {
	it('links the pages above and marks the current one', () => {
		const html = render(
			createElement(Breadcrumbs, {
				items: [{ href: '/angebote', label: 'Angebote' }, { label: 'E-Jugend' }],
				label: 'Brotkrumen',
			}),
		);

		expect(getAttribute(html, 'nav', 'aria-label')).toBe('Brotkrumen');
		expect(getAttribute(html, 'a', 'href')).toBe('/angebote');
		expect(html).toMatch(/<span aria-current="page">E-Jugend<\/span>/u);
	});
});

describe(Hero, () => {
	it('holds the main heading and leaves out an empty button row', () => {
		const props = { eyebrow: 'Fußball', lead: 'Text', title: 'E-Jugend' };

		expect(render(createElement(Hero, props))).toMatch(
			/<h1[^>]*>E-Jugend<\/h1><p[^>]*>Text<\/p><\/div>/u,
		);
		expect(render(createElement(Hero, props, 'Knopf'))).toContain('Knopf');
	});
});
