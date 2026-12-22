import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import { ButtonLink, Hero, OfferCard, TextLink } from '../index.ts';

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
