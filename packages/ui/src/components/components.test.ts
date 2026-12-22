import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import {
	Breadcrumbs,
	Button,
	ButtonLink,
	Facts,
	FaqItem,
	FilterChip,
	Hero,
	NewsCard,
	OfferCard,
	PartnerCard,
	PartnerTile,
	PersonCard,
	RadioCardGroup,
	SelectField,
	SiteFooter,
	SiteHeader,
	TextareaField,
	TextField,
	TextLink,
} from '../index.ts';

function render(node: ReactNode): string {
	return renderToStaticMarkup(node);
}

// Reads an attribute of the first element with the given tag; empty if there is none.
function getAttribute(html: string, tag: string, name: string): string {
	return new RegExp(`<${tag}[^>]*? ${name}="([^"]*)"`, 'u').exec(html)?.[1] ?? '';
}

interface FieldTexts {
	error?: string;
	hint?: string;
	id?: string;
	label: string;
}

describe('buttons', () => {
	it('does not submit a form by accident', () => {
		const button = render(createElement(Button));
		const submit = render(createElement(Button, { type: 'submit' }));

		expect(getAttribute(button, 'button', 'type')).toBe('button');
		expect(getAttribute(submit, 'button', 'type')).toBe('submit');
	});

	it('renders a link for a target', () => {
		const html = render(createElement(ButtonLink, { href: '/kontakt', variant: 'outline' }, 'Los'));

		expect(getAttribute(html, 'a', 'href')).toBe('/kontakt');
	});

	it('tells the state of a filter', () => {
		const html = render(createElement(FilterChip, { isSelected: true }, 'Für mich'));

		expect(getAttribute(html, 'button', 'aria-pressed')).toBe('true');
	});

	it('hides the arrow of an external link from screen readers', () => {
		const html = render(createElement(TextLink, { href: 'https://example.org', isExternal: true }));

		expect(html).toContain('<span aria-hidden="true"> ↗</span>');
	});
});

describe.each([
	['input', (props: FieldTexts) => createElement(TextField, props)],
	['textarea', (props: FieldTexts) => createElement(TextareaField, props)],
	['select', (props: FieldTexts) => createElement(SelectField, props)],
] as const)('%s field', (tag, createField) => {
	it('connects the label, the hint and the error', () => {
		const html = render(
			createField({
				error: 'Fehlt',
				hint: 'Hilfe',
				id: 'x',
				label: 'Name',
			}),
		);

		expect(getAttribute(html, 'label', 'for')).toBe('x');
		expect(getAttribute(html, tag, 'id')).toBe('x');
		expect(getAttribute(html, tag, 'aria-describedby')).toBe('x-error x-hint');
		expect(html).toMatch(/id="x-hint">Hilfe<.*id="x-error">.*Fehlt</u);
	});

	it('marks an error as invalid', () => {
		const html = render(createField({ error: 'Fehlt', label: 'Name' }));

		expect(getAttribute(html, tag, 'aria-invalid')).toBe('true');
	});

	it('is valid and has no description without messages', () => {
		const html = render(createField({ label: 'Name' }));

		expect(getAttribute(html, tag, 'aria-describedby')).toBe('');
		expect(getAttribute(html, tag, 'aria-invalid')).toBe('false');
		expect(getAttribute(html, 'label', 'for')).toBe(getAttribute(html, tag, 'id'));
	});
});

describe(RadioCardGroup, () => {
	it('names the group, describes the error and picks the default', () => {
		const html = render(
			createElement(RadioCardGroup, {
				defaultValue: 'b',
				error: 'Bitte wähle aus.',
				legend: 'Welcher Antrag?',
				name: 'kind',
				options: [
					{ label: 'A', value: 'a' },
					{ description: 'Mit Foto', label: 'B', value: 'b' },
				],
			}),
		);

		expect(html).toMatch(/<legend[^>]*>Welcher Antrag\?<\/legend>/u);
		expect(getAttribute(html, 'fieldset', 'aria-invalid')).toBe('true');
		expect(html).toContain(`id="${getAttribute(html, 'fieldset', 'aria-describedby')}"`);
		expect(html.match(/<input[^>]*checked=""[^>]*>/gu)).toStrictEqual([
			expect.stringContaining('value="b"'),
		]);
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

	it('shows a message without a page of its own as plain text', () => {
		const html = render(
			createElement(NewsCard, {
				category: 'Verein',
				date: '1. Januar 2027',
				dateTime: '2027-01-01',
				teaser: 'Text',
				title: 'Neue Anträge',
			}),
		);

		expect(html).not.toContain('<a ');
		expect(getAttribute(html, 'time', 'dateTime')).toBe('2027-01-01');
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

	it('names a partner with and without a logo', () => {
		const logo = createElement('img', { alt: '', src: '/logo.svg' });

		expect(render(createElement(PartnerTile, { name: 'Firma' }))).toMatch(
			/^<div[^>]*>Firma<\/div>$/u,
		);
		expect(render(createElement(PartnerTile, { href: '/', logo, name: 'Firma' }))).toContain(
			'<span class="sr-only">Firma</span></a>',
		);
	});

	it('links the name of a partner card and gives main partners more room', () => {
		const card = render(createElement(PartnerCard, { name: 'Firma' }));
		const main = render(
			createElement(PartnerCard, {
				description: 'Seit 2014 dabei.',
				href: '/firma',
				isMain: true,
				name: 'Firma',
			}),
		);

		expect(card).toContain('h-32');
		expect(card).not.toContain('<p');
		expect(main).toContain('h-48');
		expect(main).toContain('Seit 2014 dabei.</p>');
		expect(getAttribute(main, 'a', 'href')).toBe('/firma');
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

describe(SiteHeader, () => {
	const html = render(
		createElement(SiteHeader, {
			action: { href: '/probe', label: 'Probetraining' },
			homeHref: '/',
			labels: { language: 'Sprache', mainNavigation: 'Hauptmenü', menu: 'Menü' },
			languages: [
				{ code: 'DE', name: 'Deutsch' },
				{ code: 'EN', href: '/en', name: 'English' },
			],
			menuThemeControl: 'Farbschema im Menü',
			navigation: [
				{ href: '/angebote', isCurrent: true, label: 'Angebote' },
				{ href: '/kontakt', label: 'Kontakt' },
			],
			themeControl: 'Farbschema',
			wordMark: { name: 'Neuwied', prefix: 'Heimatsportverein' },
		}),
	);

	it('opens the menu with the named button', () => {
		const target = getAttribute(html, 'button', 'popoverTarget');

		expect(getAttribute(html, 'button', 'aria-label')).toBe('Menü');
		expect(target).not.toBe('');
		expect(html).toMatch(new RegExp(`id="${target}" popover="auto"`, 'u'));
	});

	it('marks the current page in both navigations', () => {
		expect(html.match(/aria-current="page"[^>]*href="\/angebote"/gu)).toHaveLength(2);
		expect(html).not.toMatch(/aria-current="page"[^>]*href="\/kontakt"/u);
	});

	it('leaves out the list with a single language', () => {
		const single = render(
			createElement(SiteHeader, {
				homeHref: '/',
				labels: { language: 'Sprache', mainNavigation: 'Hauptmenü', menu: 'Menü' },
				languages: [{ code: 'DE', name: 'Deutsch' }],
				navigation: [],
				wordMark: { name: 'Neuwied', prefix: 'Heimatsportverein' },
			}),
		);

		expect(single).not.toContain('Sprache');
	});

	it('links only to the other language', () => {
		expect(html).toMatch(/href="\/en" hrefLang="en" lang="en"/u);
		expect(html).not.toContain('lang="de"');
	});

	it('shows the theme control in the bar and in the menu', () => {
		expect(html.match(/Farbschema/gu)).toHaveLength(2);
	});
});

describe(SiteFooter, () => {
	it('leaves out a group without links', () => {
		const html = render(
			createElement(SiteFooter, {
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
			}),
		);

		expect(html).not.toContain('Folg uns');
		expect(html).toContain('Impressum');
		expect(html).toContain('Extern<span aria-hidden="true"> ↗</span>');
	});
});
