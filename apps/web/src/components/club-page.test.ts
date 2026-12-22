import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import { ClubPage, type ClubPageContent, type ClubRole } from './club-page.tsx';

function text(de: string): { _type: 'localeString'; de: string } {
	return { _type: 'localeString', de };
}

const page: ClubPageContent = {
	body: null,
	downloads: null,
	hero: {
		buttons: null,
		eyebrow: null,
		lead: null,
		photo: null,
		title: { _type: 'localeText', de: 'Unser Verein' },
	},
	labels: {
		board: text('Vorstand'),
		contacts: text('Ansprechpersonen'),
		downloads: text('Downloads'),
		questions: text('Häufige Fragen'),
		vacant: text('Zurzeit nicht besetzt'),
	},
	questions: null,
	teaser: null,
	title: text('Verein'),
};

const chair: ClubRole = {
	area: 'board',
	description: null,
	email: 'vorsitz@hsv-neuwied.de',
	id: 'chair',
	persons: [{ email: 'erika@hsv-neuwied.de', id: 'erika', name: 'Erika Muster', photo: null }],
	title: text('1. Vorsitz'),
};

const youth: ClubRole = {
	area: 'other',
	description: null,
	email: null,
	id: 'youth',
	persons: null,
	title: text('Jugendleitung'),
};

function render(content: ClubPageContent, roles: ClubRole[]): string {
	return renderToStaticMarkup(createElement(ClubPage, { locale: 'de', page: content, roles }));
}

describe(ClubPage, () => {
	it('separates the board from the other contact persons', () => {
		const html = render(page, [youth, chair]);

		expect(html.indexOf('Erika Muster')).toBeLessThan(html.indexOf('Jugendleitung'));
		expect(html).toContain('id="vorstand"');
		expect(html).toContain('id="ansprechpersonen"');
	});

	it('shows the address of the role instead of the one of the person', () => {
		const html = render(page, [chair]);

		expect(html).toContain('href="mailto:vorsitz@hsv-neuwied.de"');
		expect(html).not.toContain('erika@hsv-neuwied.de');
	});

	it('names a role nobody holds', () => {
		expect(render(page, [youth])).toContain('Zurzeit nicht besetzt');
	});

	it('leaves out sections without content', () => {
		const html = render(page, []);

		expect(html).not.toContain('id="vorstand"');
		expect(html).not.toContain('id="downloads"');
		expect(html).not.toContain('id="ueber-uns"');
	});

	it('lists the downloads below their heading', () => {
		const html = render(
			{
				...page,
				downloads: [
					{ description: null, id: 'a', title: text('Satzung'), url: 'https://example.org/a.pdf' },
				],
			},
			[],
		);

		expect(html).toContain('id="downloads"');
		expect(html).toContain('href="https://example.org/a.pdf"');
	});

	it('names the missing heading', () => {
		expect(() => render({ ...page, labels: null }, [])).toThrow('Beschriftungen');
	});
});
